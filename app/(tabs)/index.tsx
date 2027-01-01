/**
 * FlowLab Almaty — Главный экран.
 */

import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { ReportCard } from '@/components/reports/ReportCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { SafeScreen } from '@/components/ui/SafeScreen';
import { StatCard } from '@/components/ui/StatCard';
import { getCategory } from '@/constants/categories';
import { Colors, FontSize, FontWeight, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/lib/i18n';
import { useFlowStore } from '@/store/useFlowStore';

export default function HomeScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { t } = useTranslation();
  const router = useRouter();

  const reports = useFlowStore((s) => s.reports);
  const clusters = useFlowStore((s) => s.clusters);
  const ready = useFlowStore((s) => s.ready);
  const refresh = useFlowStore((s) => s.refresh);
  const bootstrap = useFlowStore((s) => s.bootstrap);

  useEffect(() => {
    if (!ready) bootstrap();
  }, [ready, bootstrap]);

  const problemZones = clusters.filter((c) => c.isProblem).length;
  const reports7d = reports.filter(
    (r) => Date.now() - new Date(r.createdAt).getTime() < 7 * 86_400_000,
  ).length;

  const categoryCounts = new Map<string, number>();
  for (const r of reports) {
    categoryCounts.set(r.categoryId, (categoryCounts.get(r.categoryId) ?? 0) + 1);
  }
  const topCat = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const topCategory = topCat ? getCategory(topCat[0]) : undefined;

  return (
    <SafeScreen type="tab">
      <FlatList
        data={reports.slice(0, 10)}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.greeting, { color: colors.text }]}>{t('home.greeting')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('app.tagline')}</Text>

            <View style={styles.stats}>
              <StatCard label={t('home.totalReports')} value={reports.length} color={colors.primary} />
              <View style={styles.spacer} />
              <StatCard label={t('home.problemZones')} value={problemZones} color={colors.danger} />
            </View>

            <View style={[styles.stats, { marginTop: Spacing.md }]}>
              <StatCard label={t('home.reports7d')} value={reports7d} color={colors.accent} />
              <View style={styles.spacer} />
              <StatCard
                label={t('home.topCategory')}
                value={topCategory ? t(topCategory.nameKey as Parameters<typeof t>[0]) : '—'}
                color={colors.info}
                valueFontSize={FontSize.md}
                valueLines={3}
              />
            </View>

            <View style={styles.actions}>
              <Button
                title={t('home.create')}
                icon="plus.circle.fill"
                onPress={() => router.push('/report/new')}
                style={{ flex: 1 }}
              />
            </View>

            {reports.length > 0 && (
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {t('home.latest')}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            emoji="🚦"
            title={t('home.empty')}
          />
        }
        renderItem={({ item }) => (
          <ReportCard
            report={item}
            onPress={() => router.push({ pathname: '/report/[id]', params: { id: item.id } })}
          />
        )}
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  header: { marginBottom: Spacing.lg },
  greeting: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold },
  subtitle: { fontSize: FontSize.md, marginTop: Spacing.xs, marginBottom: Spacing.xl },
  stats: { flexDirection: 'row' },
  spacer: { width: Spacing.md },
  actions: { marginTop: Spacing.xl },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, marginTop: Spacing.xl, marginBottom: Spacing.md },
});