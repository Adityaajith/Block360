import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '../constants/theme';
import {
  MOCK_TRANSACTIONS,
  MARGINAL_TAX_RATE,
  computeDashboardStats,
  formatCompactCurrency,
} from '../data/mockTransactions';
import TransactionRow from '../components/TransactionRow';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen({ onNavigate }) {
  const insets = useSafeAreaInsets();
  const stats = useMemo(
    () => computeDashboardStats(MOCK_TRANSACTIONS),
    [],
  );
  const recent = MOCK_TRANSACTIONS.slice(0, 4);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.md },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.title}>Dashboard</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>B3</Text>
        </View>
      </View>

      <View style={styles.savingsCard}>
        <View style={styles.savingsHeader}>
          <View style={styles.savingsIcon}>
            <Ionicons name="wallet-outline" size={22} color={colors.savings} />
          </View>
          <Text style={styles.savingsLabel}>Estimated Tax Savings</Text>
        </View>
        <Text style={styles.savingsAmount}>
          ${stats.estimatedTaxSavings.toLocaleString()}
        </Text>
        <Text style={styles.savingsSub}>
          {stats.deductibleTotal > 0
            ? `${formatCompactCurrency(stats.deductibleTotal)} deductible × ${Math.round(MARGINAL_TAX_RATE * 100)}% marginal rate`
            : 'No deductible expenses yet'}
        </Text>
        <View style={styles.savingsStats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{stats.taggedCount}</Text>
            <Text style={styles.statLabel}>Tagged expenses</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{stats.effectiveRatePercent}%</Text>
            <Text style={styles.statLabel}>Deductible share</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {formatCompactCurrency(stats.deductibleTotal)}
            </Text>
            <Text style={styles.statLabel}>Deductible total</Text>
          </View>
        </View>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metricCard}>
          <Ionicons name="arrow-down-circle-outline" size={20} color={colors.textSecondary} />
          <Text style={styles.metricValue}>
            {formatCompactCurrency(stats.totalExpenses)}
          </Text>
          <Text style={styles.metricLabel}>Total expenses</Text>
        </View>
        <View style={styles.metricCard}>
          <Ionicons name="arrow-up-circle-outline" size={20} color={colors.savings} />
          <Text style={[styles.metricValue, styles.metricIncome]}>
            {formatCompactCurrency(stats.totalIncome)}
          </Text>
          <Text style={styles.metricLabel}>Total income</Text>
        </View>
        <View style={styles.metricCard}>
          <Ionicons name="receipt-outline" size={20} color={colors.primary} />
          <Text style={styles.metricValue}>{stats.transactionCount}</Text>
          <Text style={styles.metricLabel}>Transactions</Text>
        </View>
      </View>

      <View style={styles.quickActions}>
        <Pressable
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
          onPress={() => onNavigate('Receipt')}
        >
          <Ionicons name="scan-outline" size={24} color={colors.primary} />
          <Text style={styles.actionLabel}>Scan Receipt</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
          onPress={() => onNavigate('Transactions')}
        >
          <Ionicons name="list-outline" size={24} color={colors.primary} />
          <Text style={styles.actionLabel}>View Feed</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <Pressable onPress={() => onNavigate('Transactions')}>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        {recent.map((tx) => (
          <TransactionRow key={tx.id} transaction={tx} compact />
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
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  savingsCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  savingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  savingsIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.savingsBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  savingsLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  savingsAmount: {
    fontSize: 40,
    fontWeight: '800',
    color: colors.savings,
    letterSpacing: -1,
  },
  savingsSub: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.lg,
  },
  savingsStats: {
    flexDirection: 'row',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...typography.h3,
    color: colors.primaryDark,
  },
  statLabel: {
    ...typography.small,
    color: colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  metricValue: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.xs,
  },
  metricIncome: {
    color: colors.savings,
  },
  metricLabel: {
    ...typography.small,
    color: colors.textMuted,
    marginTop: 2,
    textAlign: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  action: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionPressed: {
    backgroundColor: colors.primaryLight,
  },
  actionLabel: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.text,
  },
  seeAll: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
