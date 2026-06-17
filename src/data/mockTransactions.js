/** Marginal rate used to estimate tax savings from deductible expenses */
export const MARGINAL_TAX_RATE = 0.32;

export const MOCK_TRANSACTIONS = [
  {
    id: '1',
    merchant: 'Adobe Creative Cloud',
    amount: -54.99,
    date: '2026-05-20',
    category: 'Software & SaaS',
    taxTag: 'Fully Deductible',
    taxType: 'deductible',
    icon: 'cloud',
  },
  {
    id: '2',
    merchant: 'United Airlines',
    amount: -342.0,
    date: '2026-05-18',
    category: 'Business Travel',
    taxTag: 'Fully Deductible',
    taxType: 'deductible',
    icon: 'airplane',
  },
  {
    id: '3',
    merchant: 'Sweetgreen',
    amount: -28.45,
    date: '2026-05-17',
    category: 'Business Meals',
    taxTag: '50% Deductible',
    taxType: 'partial',
    icon: 'restaurant',
  },
  {
    id: '4',
    merchant: 'Staples',
    amount: -67.12,
    date: '2026-05-15',
    category: 'Office Supplies',
    taxTag: 'Fully Deductible',
    taxType: 'deductible',
    icon: 'cart',
  },
  {
    id: '5',
    merchant: 'WeWork',
    amount: -450.0,
    date: '2026-05-14',
    category: 'Rent & Utilities',
    taxTag: 'Fully Deductible',
    taxType: 'deductible',
    icon: 'business',
  },
  {
    id: '6',
    merchant: 'Uber',
    amount: -24.8,
    date: '2026-05-12',
    category: 'Transportation',
    taxTag: 'Fully Deductible',
    taxType: 'deductible',
    icon: 'car',
  },
  {
    id: '7',
    merchant: 'Amazon Web Services',
    amount: -189.5,
    date: '2026-05-10',
    category: 'Cloud Hosting',
    taxTag: 'Fully Deductible',
    taxType: 'deductible',
    icon: 'server',
  },
  {
    id: '8',
    merchant: 'Client Payment — Acme Corp',
    amount: 5200.0,
    date: '2026-05-08',
    category: 'Income',
    taxTag: 'Taxable Income',
    taxType: 'income',
    icon: 'cash',
  },
  {
    id: '9',
    merchant: 'LinkedIn Premium',
    amount: -39.99,
    date: '2026-05-06',
    category: 'Marketing',
    taxTag: 'Fully Deductible',
    taxType: 'deductible',
    icon: 'megaphone',
  },
  {
    id: '10',
    merchant: 'Netflix',
    amount: -15.49,
    date: '2026-05-04',
    category: 'Personal',
    taxTag: 'Not Deductible',
    taxType: 'personal',
    icon: 'tv',
  },
];

export function formatCurrency(amount) {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount >= 0 ? `+$${formatted}` : `-$${formatted}`;
}

export function formatDate(dateStr) {
  const date = new Date(dateStr + 'T12:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatCompactCurrency(value) {
  const abs = Math.abs(value);
  if (abs >= 1000) {
    return `$${(abs / 1000).toFixed(1)}k`;
  }
  return `$${abs.toFixed(0)}`;
}

/**
 * Dashboard totals derived from mock transaction tax metadata.
 */
export function computeDashboardStats(transactions) {
  const expenses = transactions.filter((t) => t.amount < 0);
  const income = transactions.filter((t) => t.amount > 0);

  let deductibleTotal = 0;
  let taggedCount = 0;

  for (const tx of expenses) {
    const abs = Math.abs(tx.amount);
    if (tx.taxType === 'deductible') {
      deductibleTotal += abs;
      taggedCount += 1;
    } else if (tx.taxType === 'partial') {
      deductibleTotal += abs * 0.5;
      taggedCount += 1;
    }
  }

  const totalExpenses = expenses.reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);
  const estimatedTaxSavings = Math.round(deductibleTotal * MARGINAL_TAX_RATE);
  const effectiveRatePercent =
    totalExpenses > 0 ? Math.round((deductibleTotal / totalExpenses) * 100) : 0;

  return {
    estimatedTaxSavings,
    deductibleTotal,
    taggedCount,
    effectiveRatePercent,
    totalExpenses,
    totalIncome,
    expenseCount: expenses.length,
    transactionCount: transactions.length,
  };
}
