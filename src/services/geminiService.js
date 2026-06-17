import axios from 'axios';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const GEMINI_BASE_URL =
  'https://generativelanguage.googleapis.com/v1beta/models';

/** Requested model; falls back if API returns 404 (1.5-flash retired for many keys). */
const PRIMARY_MODEL = 'gemini-1.5-flash';
const FALLBACK_MODELS = [
  'gemini-2.0-flash',
  'gemini-2.5-flash',
  'gemini-flash-latest',
];

export const TAX_CATEGORIES = [
  'Business',
  'Medical',
  'Charitable',
  'Personal',
  'Education',
  'Travel',
];

export const CONFIDENCE_LEVELS = ['high', 'medium', 'low'];

function assertApiKey() {
  if (!GEMINI_API_KEY) {
    throw new Error(
      'Missing EXPO_PUBLIC_GEMINI_API_KEY. Add it to your .env file and restart Expo.',
    );
  }
}

function buildGenerateContentUrl(model) {
  return `${GEMINI_BASE_URL}/${model}:generateContent?key=${GEMINI_API_KEY}`;
}

/**
 * Build the Gemini REST request body with contents[] and parts[].
 * @param {Array<{ text?: string, inline_data?: { mime_type: string, data: string } }>} parts
 */
function buildRequestBody(parts, { maxOutputTokens = 256 } = {}) {
  return {
    contents: [
      {
        role: 'user',
        parts: parts.map((part) => {
          if (part.text != null) {
            return { text: part.text };
          }
          if (part.inline_data) {
            return {
              inline_data: {
                mime_type: part.inline_data.mime_type,
                data: part.inline_data.data,
              },
            };
          }
          return part;
        }),
      },
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens,
      responseMimeType: 'application/json',
    },
  };
}

function extractApiError(error) {
  const apiError = error?.response?.data?.error;
  if (apiError?.message) {
    return `${apiError.message} (${apiError.status || error.response?.status})`;
  }
  return error?.message || 'Gemini API request failed';
}

async function postGenerateContent(model, body) {
  const url = buildGenerateContentUrl(model);
  return axios.post(url, body, {
    headers: { 'Content-Type': 'application/json' },
    timeout: 45000,
  });
}

async function callGemini(parts, options = {}) {
  assertApiKey();

  const body = buildRequestBody(parts, options);
  const modelsToTry = [
    process.env.EXPO_PUBLIC_GEMINI_MODEL || PRIMARY_MODEL,
    ...FALLBACK_MODELS,
  ].filter((m, i, arr) => arr.indexOf(m) === i);

  let lastError;

  for (const model of modelsToTry) {
    try {
      const { data } = await postGenerateContent(model, body);
      const text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';

      if (!text) {
        throw new Error('Empty response from Gemini API');
      }

      return parseJsonResponse(text);
    } catch (error) {
      lastError = error;
      const status = error?.response?.status;
      const isNotFound = status === 404;
      if (!isNotFound) {
        throw new Error(extractApiError(error));
      }
    }
  }

  throw new Error(
    extractApiError(lastError) ||
      'No available Gemini model found. Try gemini-2.0-flash in EXPO_PUBLIC_GEMINI_MODEL.',
  );
}

/**
 * Extract receipt fields from an image using Gemini Vision.
 * @param {string} base64Image - Base64-encoded image (no data URI prefix)
 * @param {string} mimeType - e.g. image/jpeg, image/png
 */
export async function extractReceiptFromImage(base64Image, mimeType = 'image/jpeg') {
  const prompt = `You are a receipt OCR and tax assistant for Block360.

Analyze this receipt image and extract:
- merchant: store or business name
- amount: total amount paid as a positive number (no currency symbol)
- date: transaction date as YYYY-MM-DD (best guess if partial)
- taxCategory: one of Business, Medical, Charitable, Personal, Education, Travel

Respond with ONLY valid JSON:
{
  "merchant": "<string>",
  "amount": <number>,
  "date": "YYYY-MM-DD",
  "taxCategory": "<one of the six categories>"
}`;

  const raw = await callGemini(
    [
      { text: prompt },
      {
        inline_data: {
          mime_type: mimeType,
          data: base64Image,
        },
      },
    ],
    { maxOutputTokens: 512 },
  );

  return normalizeReceipt(raw);
}

/**
 * Classify a transaction using Gemini Flash.
 * @param {string} name - Merchant or transaction name
 * @param {number} amount - Positive for income, negative for expenses
 */
export async function classifyTransaction(name, amount) {
  const isIncome = amount >= 0;
  const prompt = `You are a US tax classification assistant for Block360, a tax-smart finance app.

Classify this transaction for federal tax deduction purposes.

Transaction name: "${name}"
Amount: ${isIncome ? '+' : '-'}$${Math.abs(amount).toFixed(2)} (${isIncome ? 'income/credit' : 'expense/debit'})

Respond with ONLY valid JSON, no markdown or extra text:
{
  "taxCategory": "<one of: Business, Medical, Charitable, Personal, Education, Travel>",
  "isDeductible": <true or false>,
  "confidence": "<one of: high, medium, low>",
  "reason": "<one concise sentence, max 120 characters>"
}

Rules:
- taxCategory must be exactly one of the six listed values.
- isDeductible is false for personal expenses and income deposits.
- Business meals may be Business category with isDeductible true but note 50% limit in reason if applicable.
- Be conservative when uncertain; use lower confidence.`;

  const raw = await callGemini([{ text: prompt }]);
  return normalizeClassification(raw);
}

/**
 * Classify multiple transactions sequentially to reduce rate-limit errors.
 */
export async function classifyTransactions(
  transactions,
  { onProgress, onResult } = {},
) {
  const results = {};

  for (let i = 0; i < transactions.length; i++) {
    const tx = transactions[i];
    onProgress?.(i, transactions.length, tx.id);

    let result;
    try {
      result = await classifyTransaction(tx.merchant, tx.amount);
    } catch (err) {
      result = {
        taxCategory: 'Personal',
        isDeductible: false,
        confidence: 'low',
        reason: err.message || 'Classification failed',
        error: true,
      };
    }

    results[tx.id] = result;
    onResult?.(tx.id, result);
  }

  onProgress?.(transactions.length, transactions.length, null);
  return results;
}

function parseJsonResponse(text) {
  const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error('Could not parse Gemini JSON response');
  }
}

function normalizeReceipt(raw) {
  const taxCategory = TAX_CATEGORIES.includes(raw.taxCategory)
    ? raw.taxCategory
    : 'Business';

  const amount = Math.abs(Number(raw.amount)) || 0;
  const date =
    typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date)
      ? raw.date
      : new Date().toISOString().slice(0, 10);

  return {
    merchant: String(raw.merchant || 'Unknown Merchant').slice(0, 80),
    amount,
    date,
    taxCategory,
  };
}

function normalizeClassification(raw) {
  const taxCategory = TAX_CATEGORIES.includes(raw.taxCategory)
    ? raw.taxCategory
    : 'Personal';

  const confidence = CONFIDENCE_LEVELS.includes(raw.confidence)
    ? raw.confidence
    : 'medium';

  return {
    taxCategory,
    isDeductible: Boolean(raw.isDeductible),
    confidence,
    reason: String(raw.reason || 'No explanation provided').slice(0, 120),
  };
}
