import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { Colors, FontSize, FontWeight, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IconSymbol } from '@/components/ui/icon-symbol';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  style?: ViewStyle;
}

export function Button({ title, onPress, variant = 'primary', disabled, loading, icon, style }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const stylesByVariant: Record<Variant, ViewStyle> = {
    primary: { backgroundColor: colors.primary },
    secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    danger: { backgroundColor: colors.danger },
    ghost: { backgroundColor: 'transparent' },
  };

  const textColorByVariant: Record<Variant, string> = {
    primary: colors.onPrimary,
    secondary: colors.text,
    danger: colors.onPrimary,
    ghost: colors.primary,
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        stylesByVariant[variant],
        style,
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
      ]}>
      {loading ? (
        <ActivityIndicator color={textColorByVariant[variant]} />
      ) : (
        <>
          {icon && (
            <IconSymbol
              name={icon as Parameters<typeof IconSymbol>[0]['name']}
              size={20}
              color={textColorByVariant[variant]}
              style={styles.icon}
            />
          )}
          <Text style={[styles.text, { color: textColorByVariant[variant] }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.8 },
  icon: { marginRight: Spacing.xs },
  text: { fontSize: FontSize.md, fontWeight: FontWeight.semibold },
});