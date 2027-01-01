import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { Colors, FontSize, FontWeight, Shadows, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Card } from '@/components/ui/Card';

interface Props {
  label: string;
  value: string | number;
  icon?: string;
  color?: string;
  valueFontSize?: number;
  valueLines?: number;
}

export function StatCard({
  label,
  value,
  color,
  valueFontSize = FontSize.xxl,
  valueLines = 1,
}: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const accent = color ?? colors.primary;

  return (
    <Card style={styles.card}>
      <Text style={[styles.label, { color: colors.textSecondary }]} numberOfLines={2}>
        {label}
      </Text>
      <Text
        style={[styles.value, { color: accent, fontSize: valueFontSize }]}
        numberOfLines={valueLines}>
        {value}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 140, ...Shadows.sm },
  label: { fontSize: FontSize.sm, marginBottom: Spacing.xs },
  value: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold },
});