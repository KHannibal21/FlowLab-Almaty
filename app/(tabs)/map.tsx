/**
 * FlowLab Almaty — Карта проблем.
 */

import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MapView, { PROVIDER_DEFAULT } from 'react-native-maps';

import { ClusterMarker } from '@/components/map/ClusterMarker';
import { ReportMarker } from '@/components/map/ReportMarker';
import { Button } from '@/components/ui/Button';
import { SafeScreen } from '@/components/ui/SafeScreen';
import { CATEGORIES, getCategory } from '@/constants/categories';
import { DEMO_ALMATY_CENTER, MAP_DEFAULT_DELTA } from '@/constants/config';
import { DARK_MAP_STYLE } from '@/constants/map-style';
import { Colors, FontSize, FontWeight, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/lib/i18n';
import { useFlowStore } from '@/store/useFlowStore';
import { CategoryId } from '@/types';
import { formatDateTime } from '@/utils/date';

export default function MapScreen() {
  const scheme = useColorScheme() ?? 'light';
  const isDark = scheme === 'dark';
  const colors = Colors[scheme];
  const { t } = useTranslation();

  const reports = useFlowStore((s) => s.reports);
  const clusters = useFlowStore((s) => s.clusters);
  const ready = useFlowStore((s) => s.ready);
  const bootstrap = useFlowStore((s) => s.bootstrap);

  const [selectedCategoryId, setSelectedCategoryId] = useState<CategoryId | 'all'>('all');
  const [selectedCluster, setSelectedCluster] = useState<string | null>(null);
  const [showDemo, setShowDemo] = useState(true);
  const [mapReady, setMapReady] = useState(false);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    if (!ready) bootstrap();
  }, [ready, bootstrap]);

  const filteredReports = useMemo(
    () =>
      reports.filter((r) => {
        if (!showDemo && r.isDemo) return false;
        if (selectedCategoryId !== 'all' && r.categoryId !== selectedCategoryId) return false;
        const inProblemCluster = clusters.some((c) => c.isProblem && c.reportIds.includes(r.id));
        return !r.isDemo || !inProblemCluster;
      }),
    [reports, clusters, selectedCategoryId, showDemo],
  );

  const latestUserReport = reports.find((report) => !report.isDemo);

  useEffect(() => {
    if (!mapReady || !latestUserReport) return;
    mapRef.current?.animateToRegion(
      {
        latitude: latestUserReport.latitude,
        longitude: latestUserReport.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      },
      450,
    );
  }, [mapReady, latestUserReport]);

  const filteredClusters = useMemo(
    () =>
      clusters.filter(
        (c) => c.isProblem && (selectedCategoryId === 'all' || c.categoryId === selectedCategoryId),
      ),
    [clusters, selectedCategoryId],
  );

  return (
    <SafeScreen type="tab">
      <View style={styles.container}>
        <MapView
          ref={mapRef}
          onMapReady={() => setMapReady(true)}
          style={styles.map}
          provider={PROVIDER_DEFAULT}
          initialRegion={{
            latitude: DEMO_ALMATY_CENTER.latitude,
            longitude: DEMO_ALMATY_CENTER.longitude,
            latitudeDelta: MAP_DEFAULT_DELTA,
            longitudeDelta: MAP_DEFAULT_DELTA,
          }}
          showsUserLocation
          showsMyLocationButton
          customMapStyle={isDark ? DARK_MAP_STYLE : []}
          mapType="standard"
          showsBuildings={false}
          showsTraffic={false}>
            {filteredReports.map((r) => {
              const category = getCategory(r.categoryId);
              return (
                <ReportMarker
                  key={r.id}
                  report={r}
                  title={`${category?.emoji ?? '❓'} ${category ? t(category.nameKey as Parameters<typeof t>[0]) : t('categories.other')}`}
                />
              );
            })}
            {filteredClusters.map((c) => (
            <ClusterMarker key={c.id} cluster={c} onPress={() => setSelectedCluster(c.id)} />
            ))}
        </MapView>

        {/* УВЕЛИЧЕННЫЙ TOOLBAR */}
        <View style={[styles.filtersBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.filtersTitle, { color: colors.text }]}>
            🔍 {t('common.filter')}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContent}>
            <Pressable
              onPress={() => setSelectedCategoryId('all')}
              style={[
                styles.chip,
                {
                  backgroundColor: selectedCategoryId === 'all' ? colors.primary : colors.surfaceSecondary,
                  borderColor: selectedCategoryId === 'all' ? colors.primary : colors.border,
                },
              ]}>
              <Text
                style={{
                  color: selectedCategoryId === 'all' ? colors.onPrimary : colors.text,
                  fontSize: FontSize.md,
                  fontWeight: FontWeight.medium,
                }}>
                {t('common.all')}
              </Text>
            </Pressable>
            {CATEGORIES.map((cat) => (
              <Pressable
                key={cat.id}
                onPress={() => setSelectedCategoryId(cat.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selectedCategoryId === cat.id ? cat.color : colors.surfaceSecondary,
                    borderColor: selectedCategoryId === cat.id ? cat.color : colors.border,
                  },
                ]}>
                <Text
                  style={{
                    color: selectedCategoryId === cat.id ? '#fff' : colors.text,
                    fontSize: FontSize.md,
                  }}>
                  {cat.emoji} {t(cat.nameKey as Parameters<typeof t>[0])}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Переключатель демо */}
        <Pressable
          onPress={() => setShowDemo((v) => !v)}
          style={[styles.demoToggle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={{ fontSize: FontSize.sm, color: colors.text }}>
            {showDemo ? '✅' : '⬜'} {showDemo ? t('map.hideDemo') : t('map.showDemo')}
          </Text>
        </Pressable>

        {/* Легенда */}
        <View style={[styles.legend, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>
              {t('map.zone')}: {filteredClusters.length}
            </Text>
            <View style={{ width: Spacing.md }} />
            <View style={[styles.dot, { backgroundColor: colors.textMuted }]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>
              {t('map.singleReports')}: {filteredReports.length}
            </Text>
          </View>
        </View>

        {/* Модалка кластера */}
        {selectedCluster && (
          <>
            <Pressable
              style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}
              onPress={() => setSelectedCluster(null)}
            />
            <View style={[styles.modalContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <ClusterDetails clusterId={selectedCluster} onClose={() => setSelectedCluster(null)} />
            </View>
          </>
        )}
      </View>
    </SafeScreen>
  );
}

function ClusterDetails({ clusterId, onClose }: { clusterId: string; onClose: () => void }) {
  const cluster = useFlowStore((s) => s.clusters.find((c) => c.id === clusterId));
  const reports = useFlowStore((s) => s.reports);
  const { t, locale } = useTranslation();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const router = useRouter();
  const category = cluster ? getCategory(cluster.categoryId) : null;

  if (!cluster) return null;

  const zoneReports = reports.filter((r) => cluster.reportIds.includes(r.id));

  const handleOpen = () => {
    onClose();
    router.push({ pathname: '/cluster/[id]', params: { id: clusterId } });
  };

  return (
    <ScrollView style={{ maxHeight: 500 }} showsVerticalScrollIndicator>
      <View style={styles.modalHeader}>
        <Text style={{ fontSize: 48, textAlign: 'center' }}>{category?.emoji ?? '❓'}</Text>
        <Text style={{ fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: colors.text, textAlign: 'center', marginTop: Spacing.xs }}>
          {category ? t(category.nameKey as Parameters<typeof t>[0]) : t('categories.other')}
        </Text>
      </View>

      <View style={styles.statRow}>
        <Text style={{ color: colors.textSecondary }}>{t('cluster.reports')}</Text>
        <Text style={{ color: colors.text, fontWeight: FontWeight.bold }}>{cluster.reportsCount}</Text>
      </View>
      <View style={styles.statRow}>
        <Text style={{ color: colors.textSecondary }}>{t('cluster.authors')}</Text>
        <Text style={{ color: colors.text, fontWeight: FontWeight.bold }}>{cluster.uniqueAuthorsCount}</Text>
      </View>
      <View style={styles.statRow}>
        <Text style={{ color: colors.textSecondary }}>{t('cluster.priority')}</Text>
        <Text style={{ color: colors.accent, fontWeight: FontWeight.bold }}>{cluster.priorityScore}</Text>
      </View>
      <View style={styles.statRow}>
        <Text style={{ color: colors.textSecondary }}>{t('cluster.radius')}</Text>
        <Text style={{ color: colors.text, fontWeight: FontWeight.bold }}>
          {cluster.radiusMeters} {t('cluster.meters')}
        </Text>
      </View>
      <View style={styles.statRow}>
        <Text style={{ color: colors.textSecondary }}>{t('cluster.lastUpdate')}</Text>
        <Text style={{ color: colors.text, fontSize: FontSize.sm }}>
          {formatDateTime(cluster.lastUpdated, locale)}
        </Text>
      </View>

      <View style={{ marginTop: Spacing.md }}>
        <Text style={{ color: colors.text, fontWeight: FontWeight.semibold, marginBottom: Spacing.sm }}>
          {t('home.latest')}
        </Text>
        {zoneReports.slice(0, 3).map((r) => (
          <View key={r.id} style={{ paddingVertical: Spacing.xs }}>
            <Text style={{ color: colors.text, fontSize: FontSize.sm }} numberOfLines={2}>
              {r.description ?? `(${t('common.description')})`}
            </Text>
          </View>
        ))}
      </View>

      <Button
        title={t('map.openCluster')}
        icon="chevron.right"
        onPress={handleOpen}
        style={{ marginTop: Spacing.lg }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  filtersBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  filtersTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  filtersContent: { paddingHorizontal: Spacing.md, gap: Spacing.sm },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  demoToggle: {
    position: 'absolute',
    top: 140,
    right: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  legend: {
    position: 'absolute',
    bottom: Spacing.md,
    left: Spacing.md,
    right: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, marginRight: Spacing.xs },
  legendText: { fontSize: FontSize.sm },
  modalOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  modalContainer: {
    position: 'absolute',
    bottom: Spacing.xxl,
    left: Spacing.md,
    right: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.xl,
    maxHeight: '70%',
    borderWidth: StyleSheet.hairlineWidth,
  },
  modalHeader: { alignItems: 'center', marginBottom: Spacing.md },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.xs },
});