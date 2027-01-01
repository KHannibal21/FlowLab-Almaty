/**
 * FlowLab Almaty — управление темой (system / light / dark).
 * Персист выбора через AsyncStorage.
 */

import { useColorScheme as useRNColorScheme } from 'react-native';
import { useThemePreference } from '@/hooks/theme-preference';

export { useThemePreference, type ThemePreference } from '@/hooks/theme-preference';

export function useColorScheme(): 'light' | 'dark' {
  const systemScheme = useRNColorScheme();
  const [pref] = useThemePreference();

  if (pref === 'system') {
    return systemScheme ?? 'light';
  }
  return pref;
}