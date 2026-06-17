import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../constants/theme';
import { formatCurrency, formatDate } from '../data/mockTransactions';

const ICON_MAP = {
  cloud: 'cloud-outline',
  airplane: 'airplane-outline',
  restaurant: 'restaurant-outline',
  cart: 'cart-outline',
  business: 'business-outline',
  car: 'car-outline',
  server: 'server-outline',
  cash: 'cash-outline',
  megaphone: 'megaphone-outline',
  tv: 'tv-outline',
};

const CATEGORY_COLORS = {
  Business: { bg: colors.savingsBg, text: colors.savings },
  Medical: { bg: '#DBEAFE', text: '#1D4ED8' },
  Charitable: { bg: '#EDE9FE', text: '#6D28D9' },
  Personal: { bg: '#F3F4F6', text: colors.textMuted },
  Education: { bg: '#E0E7FF', text: '#4338CA' },
  Travel: { bg: '#CCFBF1', text: '#0F766E' },
};

const CONFIDENCE_COLORS = {
  high: colors.savings,
  medium: colors.warning,
  low: colors.textMuted,
};

function tagStyle(taxType) {
  switch (taxType) {
    case 'deductible':
      return { bg: colors.savingsBg, text: colors.savings };
    case 'partial':
      return { bg: colors.warningBg, text: colors.warning };
    case 'income':
      return { bg: '#DBEAFE', text: '#1D4ED8' };
    default:
      return { bg: '#F3F4F6', text: colors.textMuted };
  }
}

export default function TransactionRow({
  transaction,
  compact = false,
  aiClassification = null,
  aiLoading = false,
  onReclassify,
}) {
  const mockTag = tagStyle(transaction.taxType);
  const isIncome = transaction.amount > 0;

  const categoryColors = aiClassification
    ? CATEGORY_COLORS[aiClassification.taxCategory] || CATEGORY_COLORS.Personal
    : mockTag;

  const showAi = aiClassification || aiLoading;

  return (
    <View style={[styles.row, compact && styles.rowCompact]}>
      <View style={[styles.iconWrap, { backgroundColor: categoryColors.bg }]}>
        {aiLoading ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <Ionicons
            name={ICON_MAP[transaction.icon] || 'receipt-outline'}
            size={20}
            color={categoryColors.text}
          />
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.merchant} numberOfLines={1}>
          {transaction.merchant}
        </Text>

        {aiLoading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.loadingText}>Gemini is classifying…</Text>
          </View>
        ) : showAi && aiClassification ? (
          <>
            <View style={styles.aiTagRow}>
              <View style={[styles.tag, { backgroundColor: categoryColors.bg }]}>
                <Text style={[styles.tagText, { color: categoryColors.text }]}>
                  {aiClassification.taxCategory}
                </Text>
              </View>
              <View
                style={[
                  styles.tag,
                  {
                    backgroundColor: aiClassification.isDeductible
                      ? colors.savingsBg
                      : '#F3F4F6',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tagText,
                    {
                      color: aiClassification.isDeductible
                        ? colors.savings
                        : colors.textMuted,
                    },
                  ]}
                >
                  {aiClassification.isDeductible ? 'Deductible' : 'Not Deductible'}
                </Text>
              </View>
              <View style={[styles.confidenceTag, { borderColor: CONFIDENCE_COLORS[aiClassification.confidence] }]}>
                <Text style={[styles.confidenceText, { color: CONFIDENCE_COLORS[aiClassification.confidence] }]}>
                  {aiClassification.confidence}
                </Text>
              </View>
            </View>
            {!compact && (
              <Text style={styles.reason} numberOfLines={2}>
                {aiClassification.reason}
              </Text>
            )}
            {!compact && onReclassify && (
              <Pressable
                style={({ pressed }) => [
                  styles.reclassifyBtn,
                  pressed && styles.reclassifyPressed,
                  aiLoading && styles.reclassifyDisabled,
                ]}
                onPress={onReclassify}
                disabled={aiLoading}
              >
                {aiLoading ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Ionicons name="sparkles-outline" size={14} color={colors.primary} />
                )}
                <Text style={styles.reclassifyText}>
                  {aiLoading ? 'Classifying…' : 'Re-classify with AI'}
                </Text>
              </Pressable>
            )}
          </>
        ) : (
          <>
            <Text style={styles.category}>{transaction.category}</Text>
            {!compact && (
              <View style={[styles.tag, { backgroundColor: mockTag.bg }]}>
                <Text style={[styles.tagText, { color: mockTag.text }]}>
                  {transaction.taxTag}
                </Text>
              </View>
            )}
            {!compact && onReclassify && (
              <Pressable
                style={({ pressed }) => [
                  styles.reclassifyBtn,
                  pressed && styles.reclassifyPressed,
                  aiLoading && styles.reclassifyDisabled,
                ]}
                onPress={onReclassify}
                disabled={aiLoading}
              >
                {aiLoading ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Ionicons name="sparkles-outline" size={14} color={colors.primary} />
                )}
                <Text style={styles.reclassifyText}>
                  {aiLoading ? 'Classifying…' : 'Re-classify with AI'}
                </Text>
              </Pressable>
            )}
          </>
        )}
      </View>
      <View style={styles.right}>
        <Text
          style={[
            styles.amount,
            isIncome ? styles.amountIncome : styles.amountExpense,
          ]}
        >
          {formatCurrency(transaction.amount)}
        </Text>
        <Text style={styles.date}>{formatDate(transaction.date)}</Text>
        {compact && aiClassification && !aiLoading && (
          <Text style={styles.compactAi} numberOfLines={1}>
            {aiClassification.taxCategory}
          </Text>
        )}
        {compact && !aiClassification && !aiLoading && (
          <View style={[styles.tagSmall, { backgroundColor: mockTag.bg }]}>
            <Text style={[styles.tagTextSmall, { color: mockTag.text }]}>
              {transaction.taxTag}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowCompact: {
    alignItems: 'center',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  content: {
    flex: 1,
    marginRight: spacing.sm,
  },
  merchant: {
    ...typography.h3,
    color: colors.text,
    marginBottom: 2,
  },
  category: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  loadingText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  aiTagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  tagText: {
    ...typography.small,
    fontWeight: '600',
  },
  confidenceTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  confidenceText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  reason: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    ...typography.h3,
    marginBottom: 2,
  },
  amountExpense: {
    color: colors.text,
  },
  amountIncome: {
    color: colors.savings,
  },
  date: {
    ...typography.small,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  compactAi: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primary,
  },
  tagSmall: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  tagTextSmall: {
    fontSize: 10,
    fontWeight: '600',
  },
  reclassifyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  reclassifyPressed: {
    opacity: 0.8,
  },
  reclassifyDisabled: {
    opacity: 0.6,
  },
  reclassifyText: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },
});
