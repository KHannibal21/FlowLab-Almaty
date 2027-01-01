import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { getCategory } from '@/constants/categories';
import { Colors, FontSize, FontWeight, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/lib/i18n';
import { Card } from '@/components/ui/Card';
import { Report } from '@/types';
import { formatRelative } from '@/utils/date';

interface Props {
  report: Report;
  onPress?: () => void;
}

export function ReportCard({ report, onPress }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { t, locale } = useTranslation();
  const category = getCategory(report.categoryId);

  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.categoryBadge, { backgroundColor: category?.color ?? colors.primary }]}>
          <Text style={styles.emoji}>{category?.emoji ?? '❓'}</Text>
          <Text style={styles.categoryText}>
            {category ? t(category.nameKey as Parameters<typeof t>[0]) : t('categories.other')}
          </Text>
        </View>
        {report.isDemo && (
          <View style={[styles.demoBadge, { backgroundColor: colors.accentSoft }]}>
            <Text style={[styles.demoText, { color: colors.accent }]}>🧪</Text>
          </View>
        )}
      </View>

      {report.description ? (
        <Text style={[styles.description, { color: colors.text }]} numberOfLines={3}>
          {report.description}
        </Text>
      ) : null}

      <View style={styles.footer}>
        <Text style={[styles.meta, { color: colors.textMuted }]}>
          {formatRelative(report.createdAt, locale)}
        </Text>
        {onPress ? (
          <Text style={[styles.meta, { color: colors.primary }]}>
            {t('common.details')} ›
          </Text>
        ) : null}
      </View>

      {report.imageUri && (
        <Image source={{ uri: report.imageUri }} style={styles.image} />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: Spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  emoji: { marginRight: Spacing.xs },
  categoryText: { color: '#fff', fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  demoBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  demoText: { fontSize: FontSize.xs },
  description: { fontSize: FontSize.md, marginBottom: Spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meta: { fontSize: FontSize.xs },
  image: { width: '100%', height: 160, borderRadius: Radius.md, marginTop: Spacing.md },
});