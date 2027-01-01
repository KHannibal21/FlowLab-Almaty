/**
 * FlowLab Almaty — Детали кластера.
 */

import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AIAnalysisView } from '@/components/ai/AIAnalysisView';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { SafeScreen } from '@/components/ui/SafeScreen';
import { getCategory } from '@/constants/categories';
import { Colors, FontSize, FontWeight, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/lib/i18n';
import { useFlowStore } from '@/store/useFlowStore';
import { isAIError } from '@/services/aiService';
import { formatDateTime } from '@/utils/date';

export default function ClusterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { t, locale } = useTranslation();

  const cluster = useFlowStore((s) => s.clusters.find((c) => c.id === id));
  const runAI = useFlowStore((s) => s.runAIForCluster);
  const aiResults = useFlowStore((s) => s.aiResults);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const category = cluster ? getCategory(cluster.categoryId) : null;
  const aiResult = id ? aiResults.get(id) : null;

  async function handleAnalyze() {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      await runAI(id);
    } catch (err) {
      if (isAIError(err)) {
        if (err.code === 'offline') setError(t('cluster.aiOffline'));
        else if (err.code === 'no_key') setError(t('cluster.aiUnavailable'));
        else if (err.code === 'all_models_failed') setError(t('errors.allModelsFailed'));
        else setError(err.message);
      } else {
        setError(t('errors.generic'));
      }
    } finally {
      setLoading(false);
    }
  }

  if (!cluster) {
    return (
      <SafeScreen type="stack">
        <EmptyState emoji="🔍" title={t('errors.generic')} />
      </SafeScreen>
    );
  }

  return (
    <SafeScreen type="stack" headerShown>
      <Stack.Screen
        options={{
          headerShown: true,
          title: t('cluster.title'),
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.primary,
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <Text style={{ fontSize: 48, textAlign: 'center' }}>{category?.emoji ?? '❓'}</Text>
          <Text style={[styles.title, { color: colors.text }]}>
            {category ? t(category.nameKey as Parameters<typeof t>[0]) : ''}
          </Text>

          <View style={styles.statRow}>
            <Text style={{ color: colors.textSecondary }}>{t('cluster.reports')}</Text>
            <Text style={{ color: colors.text, fontWeight: FontWeight.semibold }}>{cluster.reportsCount}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={{ color: colors.textSecondary }}>{t('cluster.authors')}</Text>
            <Text style={{ color: colors.text, fontWeight: FontWeight.semibold }}>{cluster.uniqueAuthorsCount}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={{ color: colors.textSecondary }}>{t('cluster.priority')}</Text>
            <Text style={{ color: colors.accent, fontWeight: FontWeight.semibold }}>{cluster.priorityScore}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={{ color: colors.textSecondary }}>{t('cluster.radius')}</Text>
            <Text style={{ color: colors.text, fontWeight: FontWeight.semibold }}>
              {cluster.radiusMeters} {t('cluster.meters')}
            </Text>
          </View>
          <View style={styles.statRow}>
            <Text style={{ color: colors.textSecondary }}>{t('cluster.lastUpdate')}</Text>
            <Text style={{ color: colors.text }}>{formatDateTime(cluster.lastUpdated, locale)}</Text>
          </View>
        </Card>

        <Button
          title={aiResult ? t('cluster.aiRetry') : t('cluster.aiAnalyze')}
          icon="sparkles"
          onPress={handleAnalyze}
          loading={loading}
          style={{ marginTop: Spacing.lg }}
        />

        {loading && (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ color: colors.textSecondary, marginTop: Spacing.sm }}>
              {t('cluster.aiLoading')}
            </Text>
          </View>
        )}

        {error && (
          <Card style={{ marginTop: Spacing.lg, backgroundColor: colors.danger + '15' }}>
            <Text style={{ color: colors.danger, fontWeight: FontWeight.semibold }}>{error}</Text>
            <Button
              title={t('cluster.aiRetry')}
              variant="secondary"
              onPress={handleAnalyze}
              style={{ marginTop: Spacing.md }}
            />
          </Card>
        )}

        {aiResult && <AIAnalysisView result={aiResult} />}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  title: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, textAlign: 'center', marginVertical: Spacing.md },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.xs },
  loading: { alignItems: 'center', marginTop: Spacing.lg },
});