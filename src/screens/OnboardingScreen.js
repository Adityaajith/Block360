import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '../constants/theme';

const PILLARS = ['Tax-smart', 'Year-round', 'Every angle'];

export default function OnboardingScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={[styles.content, { paddingTop: insets.top + spacing.xxl }]}>
        <View style={styles.logoRing}>
          <View style={styles.logoInner}>
            <Ionicons name="cube" size={48} color={colors.white} />
          </View>
        </View>

        <Text style={styles.brand}>Block360</Text>

        <View style={styles.taglineRow}>
          {PILLARS.map((pillar, index) => (
            <View key={pillar} style={styles.taglineItem}>
              {index > 0 && <Text style={styles.taglineDivider}>|</Text>}
              <Text style={styles.taglineText}>{pillar}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.description}>
          Your intelligent companion for tracking expenses, scanning receipts,
          and maximizing tax deductions all year long.
        </Text>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.xl }]}>
        <Pressable
          style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
          onPress={() => navigation.replace('Main')}
        >
          <Text style={styles.ctaText}>Get Started</Text>
          <Ionicons name="arrow-forward" size={22} color={colors.white} />
        </Pressable>
        <Text style={styles.disclaimer}>
          Demo app with mock data — not financial advice
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    justifyContent: 'center',
  },
  logoRing: {
    width: 120,
    height: 120,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  logoInner: {
    width: 88,
    height: 88,
    borderRadius: radius.full,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontSize: 42,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -1.5,
    marginBottom: spacing.md,
  },
  taglineRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.xs,
  },
  taglineItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taglineDivider: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 16,
    marginHorizontal: spacing.sm,
    fontWeight: '300',
  },
  taglineText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
    letterSpacing: 0.3,
  },
  description: {
    ...typography.body,
    color: 'rgba(255,255,255,0.88)',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
  },
  footer: {
    paddingHorizontal: spacing.xl,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    paddingVertical: spacing.md + 2,
    borderRadius: radius.lg,
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  ctaPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  ctaText: {
    ...typography.h3,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  disclaimer: {
    ...typography.small,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
