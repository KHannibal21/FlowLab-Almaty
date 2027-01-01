import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AIAnalysisView } from '@/components/ai/AIAnalysisView';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { SafeScreen } from '@/components/ui/SafeScreen';
import { getCategory } from '@/constants/categories';
import { Colors, FontSize, FontWeight, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/lib/i18n';
import { isAIError } from '@/services/aiService';
import { useFlowStore } from '@/store/useFlowStore';
import { formatDateTime } from '@/utils/date';

export default function ReportDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { t, locale } = useTranslation();
  const reports = useFlowStore((state) => state.reports);
  const clusters = useFlowStore((state) => state.clusters);
  const aiResults = useFlowStore((state) => state.aiResults);
  const ready = useFlowStore((state) => state.ready);
  const bootstrap = useFlowStore((state) => state.bootstrap);
  const runAI = useFlowStore((state) => state.runAIForCluster);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) void bootstrap();
  }, [ready, bootstrap]);

  const report = reports.find((item) => item.id === id);
  const cluster = report
    ? clusters.find((item) => item.reportIds.includes(report.id))
    : undefined;
  const aiResult = cluster ? aiResults.get(cluster.id) : undefined;
  const category = report ? getCategory(report.categoryId) : undefined;

  async function handleAnalyze() {
    if (!cluster) return;
    setLoading(true);
    setError(null);
    try {
      await runAI(cluster.id);
    } catch (err) {
      if (isAIError(err)) {
        if (err.code === 'offline') setError(t('cluster.aiOffline'));
        else if (err.code === 'no_key') setError(t('cluster.aiUnavailable'));
        else if (err.code === 'timeout') setError(t('errors.timeout'));
        else if (err.code === 'network') setError(t('errors.network'));
        else if (err.code === 'all_models_failed') setError(t('errors.allModelsFailed'));
        else setError(t('errors.generic'));
      } else {
        setError(t('errors.generic'));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeScreen type="stack" headerShown>
      <Stack.Screen
        options={{
          headerShown: true,
          title: t('report.detailsTitle'),
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.primary,
        }}
      />

      {!ready ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : !report ? (
        <EmptyState emoji="🔍" title={t('report.notFound')} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Card>
            <View style={styles.categoryRow}>
              <Text style={styles.emoji}>{category?.emoji ?? '❓'}</Text>
              <Text style={[styles.categoryName, { color: colors.text }]}>
                {category ? t(category.nameKey as Parameters<typeof t>[0]) : t('categories.other')}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={{ color: colors.textSecondary }}>{t('common.date')}</Text>
              <Text style={{ color: colors.text, flexShrink: 1, textAlign: 'right' }}>
                {formatDateTime(report.createdAt, locale)}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={{ color: colors.textSecondary }}>{t('common.status')}</Text>
              <Text style={{ color: colors.text }}>{t(`status.${report.status}`)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={{ color: colors.textSecondary }}>{t('common.location')}</Text>
              <Text style={{ color: colors.text, flexShrink: 1, textAlign: 'right' }}>
                {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
              </Text>
            </View>
            {report.isDemo && (
              <Text style={[styles.demoLabel, { color: colors.accent }]}>{t('common.demoBadge')}</Text>
            )}
          </Card>

          <Card style={styles.card}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('common.description')}</Text>
            <Text style={{ color: report.description ? colors.text : colors.textMuted }}>
              {report.description || t('common.notAvailable')}
            </Text>
          </Card>

          {report.imageUri ? (
            <Image source={{ uri: report.imageUri }} style={styles.photo} resizeMode="cover" />
          ) : null}

          <Card style={styles.card}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('report.aiSection')}</Text>
            {!cluster ? (
              <Text style={{ color: colors.textSecondary }}>{t('report.aiNeedsCluster')}</Text>
            ) : (
              <>
                <Button
                  title={aiResult ? t('cluster.aiRetry') : t('cluster.aiAnalyze')}
                  icon="sparkles"
                  onPress={handleAnalyze}
                  loading={loading}
                  disabled={loading}
                />
                {loading ? (
                  <View style={styles.loading}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={{ color: colors.textSecondary, marginLeft: Spacing.sm }}>
                      {t('cluster.aiLoading')}
                    </Text>
                  </View>
                ) : null}
                {error ? (
                  <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
                ) : null}
              </>
            )}
          </Card>

          {aiResult ? <AIAnalysisView result={aiResult} /> : null}
        </ScrollView>
      )}
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { marginTop: Spacing.md },
  categoryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  emoji: { fontSize: 28, marginRight: Spacing.sm },
  categoryName: { flex: 1, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    gap: Spacing.md,
  },
  demoLabel: { marginTop: Spacing.sm, fontSize: FontSize.xs },
  sectionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, marginBottom: Spacing.sm },
  photo: { width: '100%', height: 240, marginTop: Spacing.md, borderRadius: Radius.md },
  loading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: Spacing.md },
  error: { marginTop: Spacing.md, textAlign: 'center' },
});
