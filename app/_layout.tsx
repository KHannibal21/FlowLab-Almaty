/**
 * FlowLab Almaty — Root layout.
 * Bootstrap: i18n → splash → stack navigation.
 */

import { useColorScheme } from '@/hooks/use-color-scheme';
import { DarkTheme, DefaultTheme, ThemeProvider, type Theme } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { Component, type ReactNode, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import 'react-native-reanimated';

import { Colors, FontSize, FontWeight, Spacing, getTheme } from '@/constants/theme';
import { t, useI18n } from '@/lib/i18n';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

/* -------------------------------------------------------------------------- */
/*                              Error Boundary                                */
/* -------------------------------------------------------------------------- */

interface ErrorBoundaryState {
  hasError: boolean;
}

class RootErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[FlowLab] Root crash:', error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>🛠️</Text>
          <Text style={styles.errorText}>{t('errors.generic')}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

/* -------------------------------------------------------------------------- */
/*                                 Root layout                                */
/* -------------------------------------------------------------------------- */

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const colors = getTheme(colorScheme);

  const initialized = useI18n((state) => state.initialized);
  const initI18n = useI18n((state) => state.init);

  useEffect(() => {
    void initI18n();
  }, [initI18n]);

  useEffect(() => {
    if (initialized) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [initialized]);

  const navigationTheme = useMemo<Theme>(() => {
    const base = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.danger,
      },
    };
  }, [colorScheme, colors]);

  if (!initialized) {
    return null;
  }

  return (
    <RootErrorBoundary>
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <ThemeProvider value={navigationTheme}>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'slide_from_right',
                gestureEnabled: true,
                presentation: 'card',
              }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="report/new" options={{ presentation: 'modal' }} />
              <Stack.Screen name="report/[id]" />
              <Stack.Screen name="cluster/[id]" />
            </Stack>
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </RootErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.light.background,
  },
  errorEmoji: { fontSize: FontSize.xxxl, marginBottom: Spacing.md },
  errorText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.light.textSecondary,
    textAlign: 'center',
  },
});