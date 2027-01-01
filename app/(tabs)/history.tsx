/**
 * FlowLab Almaty — История сообщений.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';

import { ReportCard } from '@/components/reports/ReportCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { SafeScreen } from '@/components/ui/SafeScreen';
import { Colors, FontSize, FontWeight, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/lib/i18n';
import { useFlowStore } from '@/store/useFlowStore';

type ReportFilter = 'all' | 'demo' | 'real';

export default function HistoryScreen() {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { t } = useTranslation();

  const reports = useFlowStore((s) => s.reports);
  const ready = useFlowStore((s) => s.ready);
  const refresh = useFlowStore((s) => s.refresh);
  const bootstrap = useFlowStore((s) => s.bootstrap);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ReportFilter>('all');

  useEffect(() => {
    if (!ready) bootstrap();
  }, [ready, bootstrap]);

  const filtered = useMemo(
    () =>
      reports.filter((r) => {
        if (filter === 'demo' && !r.isDemo) return false;
        if (filter === 'real' && r.isDemo) return false;
        if (query && !(r.description ?? '').toLowerCase().includes(query.toLowerCase())) return false;
        return true;
      }),
    [reports, query, filter],
  );

  return (
    <SafeScreen type="tab">
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t('history.title')}</Text>
        <TextInput
          placeholder={t('history.searchPlaceholder')}
          value={query}
          onChangeText={setQuery}
          style={[styles.search, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
          placeholderTextColor={colors.textMuted}
        />
        <View style={styles.filtersRow}>
          <PressableChip
            label={t('history.filterAll')}
            active={filter === 'all'}
            onPress={() => setFilter('all')}
          />
          <PressableChip
            label={t('history.filterDemo')}
            active={filter === 'demo'}
            onPress={() => setFilter('demo')}
          />
          <PressableChip
            label={t('history.filterReal')}
            active={filter === 'real'}
            onPress={() => setFilter('real')}
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}
        renderItem={({ item }) => (
          <ReportCard
            report={item}
            onPress={() => router.push({ pathname: '/report/[id]', params: { id: item.id } })}
          />
        )}
        ListEmptyComponent={
          <EmptyState emoji="📭" title={t('history.empty')} />
        }
      />
    </SafeScreen>
  );
}

function PressableChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.primary : colors.surface,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}>
      <Text style={{ color: active ? colors.onPrimary : colors.text, fontSize: FontSize.sm, fontWeight: FontWeight.medium }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { padding: Spacing.lg },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, marginBottom: Spacing.md },
  search: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.md,
    marginBottom: Spacing.md,
  },
  filtersRow: { flexDirection: 'row', gap: Spacing.sm },
  chip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: Radius.full, borderWidth: 1 },
  list: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
});