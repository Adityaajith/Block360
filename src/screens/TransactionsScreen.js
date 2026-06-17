import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '../constants/theme';
import { MOCK_TRANSACTIONS } from '../data/mockTransactions';
import TransactionRow from '../components/TransactionRow';
import { classifyTransaction } from '../services/geminiService';

function buildMockSummary(transactions) {
  const deductible = transactions.filter((t) => t.taxType === 'deductible').length;
  const partial = transactions.filter((t) => t.taxType === 'partial').length;
  const personal = transactions.filter(
    (t) => t.taxType === 'personal' || t.taxType === 'income',
  ).length;

  return [
    { label: 'Deductible', count: deductible, color: colors.savings, bg: colors.savingsBg },
    { label: 'Partial', count: partial, color: colors.warning, bg: colors.warningBg },
    { label: 'Personal', count: personal, color: colors.textMuted, bg: '#F3F4F6' },
  ];
}

export default function TransactionsScreen() {
  const insets = useSafeAreaInsets();
  const [aiClassifications, setAiClassifications] = useState({});
  const [classifyingId, setClassifyingId] = useState(null);
  const [error, setError] = useState(null);

  const summary = useMemo(() => buildMockSummary(MOCK_TRANSACTIONS), []);

  const reclassifyWithAi = useCallback(async (tx) => {
    setClassifyingId(tx.id);
    setError(null);

    try {
      const result = await classifyTransaction(tx.merchant, tx.amount);
      setAiClassifications((prev) => ({ ...prev, [tx.id]: result }));
    } catch (err) {
      setError(err.message || 'AI classification failed');
    } finally {
      setClassifyingId(null);
    }
  }, []);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.md },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Transaction Feed</Text>
      <Text style={styles.subtitle}>
        Auto-tagged with smart classifications. Tap &quot;Re-classify with AI&quot; on any
        transaction to use Gemini.
      </Text>

      {error && (
        <View style={styles.errorBanner}>
          <Ionicons name="warning-outline" size={20} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => setError(null)}>
            <Text style={styles.errorDismiss}>Dismiss</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.summaryRow}>
        {summary.map((item) => (
          <View
            key={item.label}
            style={[styles.summaryChip, { backgroundColor: item.bg }]}
          >
            <Text style={[styles.summaryCount, { color: item.color }]}>
              {item.count}
            </Text>
            <Text style={[styles.summaryLabel, { color: item.color }]}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderText}>
            <Text style={styles.cardTitle}>All Transactions</Text>
            <Text style={styles.cardMeta}>
              {MOCK_TRANSACTIONS.length} items · smart tags
            </Text>
          </View>
          <View style={styles.aiBadge}>
            <Ionicons name="sparkles" size={14} color={colors.primary} />
            <Text style={styles.aiBadgeText}>AI on demand</Text>
          </View>
        </View>

        {MOCK_TRANSACTIONS.map((tx) => (
          <TransactionRow
            key={tx.id}
            transaction={tx}
            aiClassification={aiClassifications[tx.id] ?? null}
            aiLoading={classifyingId === tx.id}
            onReclassify={() => reclassifyWithAi(tx)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  title: {
    ...typography.h1,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    backgroundColor: '#FEE2E2',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    flex: 1,
  },
  errorDismiss: {
    ...typography.caption,
    color: colors.danger,
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  summaryChip: {
    flex: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  summaryCount: {
    fontSize: 22,
    fontWeight: '800',
  },
  summaryLabel: {
    ...typography.small,
    fontWeight: '600',
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.text,
  },
  cardMeta: {
    ...typography.small,
    color: colors.textMuted,
    marginTop: 2,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  aiBadgeText: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '700',
  },
});