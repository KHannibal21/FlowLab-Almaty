import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export type ThemePreference = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'flowlab.theme';

let preference: ThemePreference = 'system';
let isLoaded = false;
let wasChangedByUser = false;
let loading: Promise<void> | null = null;
const listeners = new Set<(value: ThemePreference) => void>();

function publish(value: ThemePreference): void {
  preference = value;
  listeners.forEach((listener) => listener(value));
}

async function loadPreference(): Promise<void> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (!wasChangedByUser && (stored === 'light' || stored === 'dark' || stored === 'system')) {
      publish(stored);
    }
  } catch {
    // Keep the system default when storage is unavailable.
  } finally {
    isLoaded = true;
  }
}

function ensurePreferenceLoaded(): Promise<void> {
  if (!loading && !isLoaded) {
    loading = loadPreference();
  }
  return loading ?? Promise.resolve();
}

export async function setThemePreference(value: ThemePreference): Promise<void> {
  wasChangedByUser = true;
  publish(value);
  try {
    await AsyncStorage.setItem(STORAGE_KEY, value);
  } catch {
    // The preference remains active for the current session.
  }
}

export function useThemePreference(): [ThemePreference, (value: ThemePreference) => void] {
  const [value, setValue] = useState(preference);

  useEffect(() => {
    listeners.add(setValue);
    void ensurePreferenceLoaded();
    return () => {
      listeners.delete(setValue);
    };
  }, []);

  return [value, (nextValue) => void setThemePreference(nextValue)];
}
