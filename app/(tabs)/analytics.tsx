/**
 * FlowLab Almaty — Аналитика.
 */

import React, { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { SafeScreen } from '@/components/ui/SafeScreen';
import { StatCard } from '@/components/ui/StatCard';
import { getCategory } from '@/constants/categories';
import { Colors, FontSize, FontWeight, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/lib/i18n';
import {
  getCategoryDistribution,
  getDailyCounts,
  getHourlyCounts,
  getTopZones,
} from '@/services/analyticsService';
import { useFlowStore } from '@/store/useFlowStore';

export default function AnalyticsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { t } = useTranslation();

  const reports = useFlowStore((s) => s.reports);
  const clusters = useFlowStore((s) => s.clusters);
  const ready = useFlowStore((s) => s.ready);
  const bootstrap = useFlowStore((s) => s.bootstrap);

  useEffect(() => {
    if (!ready) bootstrap();
  }, [ready, bootstrap]);

  const distribution = useMemo(() => getCategoryDistribution(reports), [reports]);
  const daily = useMemo(() => getDailyCounts(reports, 14), [reports]);
  const hourly = useMemo(() => getHourlyCounts(reports), [reports]);
  const topZones = useMemo(() => getTopZones(clusters, 5), [clusters]);

  const totalReports = reports.length;
  const uniqueZones = clusters.filter((c) => c.isProblem).length;
  const realReports = reports.filter((r) => !r.isDemo).length;

  const maxHour = Math.max(...hourly.map((h) => h.count), 1);
  const maxDaily = Math.max(...daily.map((d) => d.count), 1);

  if (totalReports === 0) {
    return (
      <SafeScreen type="tab">
        <EmptyState emoji="📊" title={t('analytics.noData')} />
      </SafeScreen>
    );
  }

  return (
    <SafeScreen type="tab">
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>{t('analytics.title')}</Text>

        <View style={styles.statsRow}>
          <StatCard label={t('analytics.total')} value={totalReports} color={colors.primary} />
          <View style={styles.spacer} />
          <StatCard label={t('analytics.zones')} value={uniqueZones} color={colors.danger} />
        </View>
        <View style={[styles.statsRow, { marginTop: Spacing.md }]}>
          <StatCard label={t('analytics.real')} value={realReports} color={colors.info} />
        </View>

        {/* Распределение по категориям */}
        <Card style={{ marginTop: Spacing.xl }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('analytics.byCategory')}</Text>
          {distribution.map((d) => {
            const cat = getCategory(d.categoryId);
            return (
              <View key={d.categoryId} style={styles.barRow}>
                <View style={styles.barLabel}>
                  <Text style={{ fontSize: FontSize.md, color: colors.text }}>{cat?.emoji ?? '❓'}</Text>
                  <Text
                    style={{ color: colors.text, marginLeft: Spacing.xs, flex: 1 }}
                    numberOfLines={1}>
                    {cat ? t(cat.nameKey as Parameters<typeof t>[0]) : ''}
                  </Text>
                </View>
                <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
                  <View
                    style={{
                      width: `${Math.max(4, d.percentage)}%`,
                      height: 12,
                      backgroundColor: cat?.color ?? colors.primary,
                      borderRadius: Radius.full,
                    }}
                  />
                </View>
                <Text style={{ color: colors.textSecondary, width: 40, textAlign: 'right' }}>
                  {d.count}
                </Text>
              </View>
            );
          })}
        </Card>

        {/* Динамика по дням */}
        <Card style={{ marginTop: Spacing.lg }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('analytics.byDay')}</Text>
          <View style={styles.barChart}>
            {daily.map((d) => (
              <View key={d.date} style={styles.barColumn}>
                <View
                  style={{
                    width: 16,
                    height: Math.max(4, (d.count / maxDaily) * 80),
                    backgroundColor: colors.primary,
                    borderRadius: 4,
                  }}
                />
                <Text style={{ color: colors.textMuted, fontSize: 10, marginTop: 4 }}>
                  {d.date.slice(8)}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {/* По часам */}
        <Card style={{ marginTop: Spacing.lg }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('analytics.byHour')}</Text>
          <View style={styles.barChart}>
            {hourly.map((h) => (
              <View key={h.hour} style={styles.barColumn}>
                <View
                  style={{
                    width: 10,
                    height: Math.max(4, (h.count / maxHour) * 60),
                    backgroundColor: colors.accent,
                    borderRadius: 3,
                  }}
                />
                <Text style={{ color: colors.textMuted, fontSize: 9, marginTop: 4 }}>
                  {h.hour}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {/* ТОП зон */}
        {topZones.length > 0 && (
          <Card style={{ marginTop: Spacing.lg }}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('analytics.topZones')}</Text>
            {topZones.map((z, i) => {
              const cat = getCategory(z.categoryId);
              const catName = cat ? t(cat.nameKey as Parameters<typeof t>[0]) : t('categories.other');
              return (
                <View key={z.id} style={styles.zoneRow}>
                  <Text style={{ fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: colors.accent, width: 30 }}>
                    {i + 1}.
                  </Text>
                  <Text style={{ fontSize: FontSize.lg, marginRight: Spacing.sm, color: colors.text }}>
                    {cat?.emoji ?? '❓'}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: colors.text,
                        fontWeight: FontWeight.semibold,
                        fontSize: FontSize.md,
                      }}
                      numberOfLines={1}>
                      {catName}
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: FontSize.xs, marginTop: 2 }}>
                      {t('cluster.reports')}: {z.reportsCount} · {t('cluster.priority')}: {z.priorityScore}
                    </Text>
                  </View>
                </View>
              );
            })}
          </Card>
        )}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, marginBottom: Spacing.lg },
  statsRow: { flexDirection: 'row' },
  spacer: { width: Spacing.md },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, marginBottom: Spacing.md },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  barLabel: { flexDirection: 'row', alignItems: 'center', width: 140 },
  barTrack: { flex: 1, marginRight: Spacing.sm, borderRadius: Radius.full, overflow: 'hidden' },
  barChart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  barColumn: { alignItems: 'center' },
  zoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
});