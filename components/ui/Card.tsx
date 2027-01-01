import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';

import { Colors, Radius, Shadows, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface Props {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}

export function Card({ children, onPress, style }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const container: ViewStyle = {
    backgroundColor: colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    ...Shadows.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  };

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [container, style, pressed && { opacity: 0.9 }]}>
        {children}
      </Pressable>
    );
  }

  return <View style={[container, style]}>{children}</View>;
}