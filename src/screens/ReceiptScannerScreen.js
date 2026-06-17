import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '../constants/theme';
import { formatCurrency, formatDate } from '../data/mockTransactions';
import { extractReceiptFromImage } from '../services/geminiService';

const TIPS = [
  'Lay receipt flat on a contrasting surface',
  'Ensure all text is in focus and well lit',
  'Gemini Vision extracts merchant, amount, date, and tax category',
];

const CATEGORY_COLORS = {
  Business: { bg: colors.savingsBg, text: colors.savings },
  Medical: { bg: '#DBEAFE', text: '#1D4ED8' },
  Charitable: { bg: '#EDE9FE', text: '#6D28D9' },
  Personal: { bg: '#F3F4F6', text: colors.textMuted },
  Education: { bg: '#E0E7FF', text: '#4338CA' },
  Travel: { bg: '#CCFBF1', text: '#0F766E' },
};

async function requestCameraPermission() {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert(
      'Camera access needed',
      'Please enable camera permissions to scan receipts.',
    );
    return false;
  }
  return true;
}

async function requestLibraryPermission() {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert(
      'Photo access needed',
      'Please enable photo library permissions to upload receipts.',
    );
    return false;
  }
  return true;
}

export default function ReceiptScannerScreen() {
  const insets = useSafeAreaInsets();
  const [scanning, setScanning] = useState(false);
  const [previewUri, setPreviewUri] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [recentScans, setRecentScans] = useState([]);

  const processImage = async (asset) => {
    if (!asset?.base64) {
      setError('Could not read image data. Try another photo.');
      return;
    }

    setScanning(true);
    setError(null);
    setResult(null);
    setPreviewUri(asset.uri);

    const mimeType = asset.mimeType || 'image/jpeg';

    try {
      const extracted = await extractReceiptFromImage(asset.base64, mimeType);
      setResult(extracted);
      setRecentScans((prev) => [
        { ...extracted, id: Date.now().toString(), imageUri: asset.uri },
        ...prev,
      ].slice(0, 5));
    } catch (err) {
      setError(err.message || 'Failed to scan receipt');
    } finally {
      setScanning(false);
    }
  };

  const pickFromLibrary = async () => {
    const ok = await requestLibraryPermission();
    if (!ok) return;

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
      base64: true,
    });

    if (!picked.canceled && picked.assets?.[0]) {
      await processImage(picked.assets[0]);
    }
  };

  const takePhoto = async () => {
    const ok = await requestCameraPermission();
    if (!ok) return;

    const photo = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
      base64: true,
    });

    if (!photo.canceled && photo.assets?.[0]) {
      await processImage(photo.assets[0]);
    }
  };

  const clearScan = () => {
    setPreviewUri(null);
    setResult(null);
    setError(null);
  };

  const categoryStyle =
    result && (CATEGORY_COLORS[result.taxCategory] || CATEGORY_COLORS.Business);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.md },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Receipt Scanner</Text>
      <Text style={styles.subtitle}>
        Powered by Gemini Vision — extract receipt details instantly
      </Text>

      <View
        style={[styles.uploadZone, scanning && styles.uploadScanning]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.uploadTapArea,
            pressed && !scanning && styles.uploadPressed,
          ]}
          onPress={pickFromLibrary}
          disabled={scanning}
        >
          {previewUri ? (
            <Image source={{ uri: previewUri }} style={styles.preview} />
          ) : (
            <View style={styles.uploadIcon}>
              <Ionicons name="cloud-upload-outline" size={40} color={colors.primary} />
            </View>
          )}

          {scanning ? (
            <View style={styles.scanningRow}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.scanningText}>Gemini is reading your receipt…</Text>
            </View>
          ) : (
            <>
              <Text style={styles.uploadTitle}>Tap to upload receipt</Text>
              <Text style={styles.uploadHint}>PNG, JPG — analyzed with Gemini Vision</Text>
            </>
          )}
        </Pressable>

        {!scanning && (
          <>
            <View style={styles.uploadDivider}>
              <View style={styles.line} />
              <Text style={styles.orText}>or</Text>
              <View style={styles.line} />
            </View>
            <Pressable
              style={({ pressed }) => [
                styles.cameraBtn,
                pressed && styles.cameraBtnPressed,
              ]}
              onPress={takePhoto}
            >
              <Ionicons name="camera-outline" size={18} color={colors.white} />
              <Text style={styles.cameraBtnText}>Take Photo</Text>
            </Pressable>
          </>
        )}
      </View>

      {error && (
        <View style={styles.errorCard}>
          <Ionicons name="alert-circle-outline" size={22} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={clearScan}>
            <Text style={styles.errorDismiss}>Dismiss</Text>
          </Pressable>
        </View>
      )}

      {result && !scanning && (
        <View style={styles.resultCard}>
          <View style={styles.resultHeader}>
            <Ionicons name="checkmark-circle" size={24} color={colors.savings} />
            <Text style={styles.resultTitle}>Extracted Receipt</Text>
            <Pressable onPress={clearScan} hitSlop={8}>
              <Ionicons name="close-circle-outline" size={22} color={colors.textMuted} />
            </Pressable>
          </View>

          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Merchant</Text>
            <Text style={styles.resultValue}>{result.merchant}</Text>
          </View>
          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Amount</Text>
            <Text style={styles.resultValue}>
              {formatCurrency(-result.amount)}
            </Text>
          </View>
          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Date</Text>
            <Text style={styles.resultValue}>{formatDate(result.date)}</Text>
          </View>
          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Tax Category</Text>
            <View style={[styles.categoryBadge, { backgroundColor: categoryStyle.bg }]}>
              <Text style={[styles.categoryText, { color: categoryStyle.text }]}>
                {result.taxCategory}
              </Text>
            </View>
          </View>
        </View>
      )}

      <Text style={styles.sectionTitle}>Recent scans</Text>
      {recentScans.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="document-outline" size={32} color={colors.textMuted} />
          <Text style={styles.emptyText}>No receipts scanned yet</Text>
          <Text style={styles.emptyHint}>
            Upload or take a photo to extract details with Gemini Vision
          </Text>
        </View>
      ) : (
        recentScans.map((scan) => {
          const chip = CATEGORY_COLORS[scan.taxCategory] || CATEGORY_COLORS.Business;
          return (
            <View key={scan.id} style={styles.recentCard}>
              {scan.imageUri ? (
                <Image source={{ uri: scan.imageUri }} style={styles.recentThumb} />
              ) : (
                <View style={styles.recentThumbPlaceholder}>
                  <Ionicons name="receipt-outline" size={20} color={colors.textMuted} />
                </View>
              )}
              <View style={styles.recentInfo}>
                <Text style={styles.recentMerchant} numberOfLines={1}>
                  {scan.merchant}
                </Text>
                <Text style={styles.recentMeta}>
                  {formatCurrency(-scan.amount)} · {formatDate(scan.date)}
                </Text>
                <View style={[styles.categoryBadgeSmall, { backgroundColor: chip.bg }]}>
                  <Text style={[styles.categoryTextSmall, { color: chip.text }]}>
                    {scan.taxCategory}
                  </Text>
                </View>
              </View>
            </View>
          );
        })
      )}

      <Text style={styles.sectionTitle}>Tips for best results</Text>
      {TIPS.map((tip, i) => (
        <View key={tip} style={styles.tipRow}>
          <View style={styles.tipNumber}>
            <Text style={styles.tipNumberText}>{i + 1}</Text>
          </View>
          <Text style={styles.tipText}>{tip}</Text>
        </View>
      ))}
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
  uploadZone: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  uploadTapArea: {
    width: '100%',
    alignItems: 'center',
  },
  uploadPressed: {
    opacity: 0.85,
  },
  uploadScanning: {
    borderStyle: 'solid',
  },
  preview: {
    width: '100%',
    height: 160,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    resizeMode: 'cover',
  },
  uploadIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  scanningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  scanningText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  uploadTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  uploadHint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  uploadDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: spacing.lg,
    gap: spacing.md,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  orText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  cameraBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  cameraBtnPressed: {
    opacity: 0.85,
  },
  cameraBtnText: {
    ...typography.h3,
    color: colors.white,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    backgroundColor: '#FEE2E2',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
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
  resultCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.savings,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  resultTitle: {
    ...typography.h3,
    color: colors.text,
    flex: 1,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resultLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  resultValue: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    marginLeft: spacing.md,
  },
  categoryBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  categoryText: {
    ...typography.caption,
    fontWeight: '700',
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  emptyCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    fontWeight: '600',
    marginTop: spacing.md,
  },
  emptyHint: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xs,
    lineHeight: 20,
  },
  recentCard: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  recentThumb: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    marginRight: spacing.md,
  },
  recentThumbPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  recentInfo: {
    flex: 1,
  },
  recentMerchant: {
    ...typography.h3,
    color: colors.text,
  },
  recentMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  categoryBadgeSmall: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    marginTop: spacing.xs,
  },
  categoryTextSmall: {
    fontSize: 10,
    fontWeight: '700',
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tipNumber: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  tipNumberText: {
    fontWeight: '700',
    color: colors.primary,
    fontSize: 13,
  },
  tipText: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
});
