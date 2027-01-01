/**
 * Обёртка SafeAreaView для всех экранов.
 * `type: 'tab'` — верхний inset, без bottom; `type: 'stack'` — stack insets.
 * Если native header уже показан, верхний inset обрабатывает навигация.
 * Поддерживает KeyboardAvoidingView опционально.
 */

import React from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type SafeScreenType = 'tab' | 'stack';

interface Props {
  type: SafeScreenType;
  children: React.ReactNode;
  style?: ViewStyle;
  keyboardAware?: boolean;
  headerShown?: boolean;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}

export function SafeScreen({
  type,
  children,
  style,
  keyboardAware = false,
  headerShown = false,
  edges,
}: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const computedEdges = edges ?? (
    type === 'tab'
      ? ['top', 'left', 'right']
      : [...(headerShown ? [] : ['top' as const]), 'left', 'right', 'bottom']
  );

  const content = (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }, style]}
      edges={computedEdges}>
      {children}
    </SafeAreaView>
  );

  if (keyboardAware) {
    return (
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}>
        {content}
      </KeyboardAvoidingView>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});