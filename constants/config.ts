/**
 * FlowLab Almaty — app config.
 * Читаем env-переменные и дефолтные значения.
 */

export const CLUSTER_RADIUS_METERS = 150;
export const MIN_REPORTS_FOR_PROBLEM = 3;

export const AI_CONFIG = {
  timeoutMs: 25_000,
  backoffMs: 300,
  maxTokens: 1024,
  temperature: 0.2,
  /** Fallback-цепочка моделей. Первая упала — пробуем следующую. */
  modelChain: [
    { provider: 'gemini' as const, model: 'gemini-3.5-flash-lite' },
    { provider: 'gemini' as const, model: 'gemini-3.1-pro' },
    { provider: 'gemini' as const, model: 'gemini-3.1-pro-preview' },
    { provider: 'gemini' as const, model: 'gemini-3.1-flash-lite' },
    { provider: 'gemini' as const, model: 'gemini-3-flash-preview' },
    { provider: 'gemini' as const, model: 'gemini-2.5-pro' },
    { provider: 'gemini' as const, model: 'gemini-2.5-flash' },
    { provider: 'gemini' as const, model: 'gemini-2.5-flash-lite' },
    { provider: 'gemini' as const, model: 'gemini-3.5-flash' },
    { provider: 'gemini' as const, model: 'gemini-3.6-flash' },
    { provider: 'gemini' as const, model: 'gemini-3.7-flash' },
    { provider: 'gemini' as const, model: 'gemini-3.8-flash' },
    { provider: 'gemini' as const, model: 'gemini-4-argon' },
    { provider: 'gemini' as const, model: 'gemini-flash-latest' },
  ],
};

export const GEMINI_API_KEY =
  process.env.EXPO_PUBLIC_GEMINI_API_KEY?.trim() ?? null;

export const DEMO_ALMATY_CENTER = {
  latitude: 43.2389,
  longitude: 76.8897,
};

export const MAP_DEFAULT_DELTA = 0.06;