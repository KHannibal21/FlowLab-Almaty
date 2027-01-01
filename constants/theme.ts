/**
 * FlowLab Almaty — Design System / Theme tokens.
 *
 * Единственный источник правды для цветов, типографики, отступов, радиусов,
 * теней и layout-метрик приложения.
 *
 * Совместимость с шаблоном Expo:
 * - `Colors[mode].text / background / tint / icon / tabIconDefault / tabIconSelected`
 *   и форма `Fonts` сохранены, чтобы шаблонные компоненты (ThemedText, ThemedView)
 *   продолжали работать без правок.
 *
 * Палитра бренда (из ТЗ):
 * - Основной тёмно-синий: #142B3B
 * - Бирюзовый:            #168C83
 * - Светлый фон:          #EAF3F4
 * - Оранжевый акцент:     #D97736
 * - Основной текст:       #202B33
 */

import { Platform, type TextStyle, type ViewStyle } from 'react-native';

/* -------------------------------------------------------------------------- */
/*                                    Режимы                                  */
/* -------------------------------------------------------------------------- */

export type ThemeMode = 'light' | 'dark';

/* -------------------------------------------------------------------------- */
/*                               Базовые токены                               */
/* -------------------------------------------------------------------------- */

const tintColorLight = '#168C83';
const tintColorDark = '#2BB3A8';

/** «Сырая» палитра бренда. Используй только если нужен чистый токен. */
export const BrandPalette = {
  navy: '#142B3B',
  teal: '#168C83',
  tealBright: '#2BB3A8',
  mist: '#EAF3F4',
  orange: '#D97736',
  orangeBright: '#E08A4C',
  ink: '#202B33',
  night: '#0E1A24',
  nightSurface: '#142B3B',
} as const;

/* -------------------------------------------------------------------------- */
/*                                  Цвета тем                                 */
/* -------------------------------------------------------------------------- */

export interface ThemeColors {
  /* Текст */
  text: string;
  textSecondary: string;
  textMuted: string;

  /* Поверхности */
  background: string;
  surface: string;
  surfaceSecondary: string;
  card: string;

  /* Навигация / акценты (legacy-ключи шаблона) */
  tint: string;
  icon: string;
  tabIconDefault: string;
  tabIconSelected: string;

  /* Бренд */
  primary: string;
  primaryDark: string;
  onPrimary: string;
  accent: string;
  accentSoft: string;

  /* Границы и оверлеи */
  border: string;
  borderStrong: string;
  overlay: string;
  skeleton: string;

  /* Семантика */
  success: string;
  warning: string;
  danger: string;
  info: string;

  /* Палитра для графиков аналитики (8 категорий) */
  chart: string[];
}

export const Colors: Record<ThemeMode, ThemeColors> = {
  light: {
    text: '#202B33',
    textSecondary: '#4A5A66',
    textMuted: '#7C8D97',

    background: '#EAF3F4',
    surface: '#FFFFFF',
    surfaceSecondary: '#F3F8F8',
    card: '#FFFFFF',

    tint: tintColorLight,
    icon: '#5C6B76',
    tabIconDefault: '#7C8D97',
    tabIconSelected: tintColorLight,

    primary: '#168C83',
    primaryDark: '#142B3B',
    onPrimary: '#FFFFFF',
    accent: '#D97736',
    accentSoft: '#FBEADD',

    border: '#D5E3E5',
    borderStrong: '#B9CDD0',
    overlay: 'rgba(20, 43, 59, 0.55)',
    skeleton: '#DDE9EA',

    success: '#16A34A',
    warning: '#CA8A04',
    danger: '#DC2626',
    info: '#2563EB',

    chart: ['#168C83', '#D97736', '#2563EB', '#7C3AED', '#DC2626', '#0EA5E9', '#CA8A04', '#64748B'],
  },
  dark: {
    text: '#EAF3F4',
    textSecondary: '#C0D0D6',
    textMuted: '#8CA0AA',

    background: '#0E1A24',
    surface: '#142B3B',
    surfaceSecondary: '#1A3444',
    card: '#16303F',

    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#8CA0AA',
    tabIconSelected: tintColorDark,

    primary: '#2BB3A8',
    primaryDark: '#0B1B26',
    onPrimary: '#FFFFFF',
    accent: '#E08A4C',
    accentSoft: '#3A2A1C',

    border: '#23404F',
    borderStrong: '#31576A',
    overlay: 'rgba(4, 12, 18, 0.66)',
    skeleton: '#1D3A4A',

    success: '#34D399',
    warning: '#FBBF24',
    danger: '#F87171',
    info: '#60A5FA',

    chart: ['#2BB3A8', '#E08A4C', '#60A5FA', '#A78BFA', '#F87171', '#38BDF8', '#FBBF24', '#94A3B8'],
  },
};

/** Безопасный доступ к теме, если colorScheme ещё не определён. */
export function getTheme(mode: ThemeMode | null | undefined): ThemeColors {
  return Colors[mode ?? 'light'];
}

/* -------------------------------------------------------------------------- */
/*                                   Шрифты                                   */
/* -------------------------------------------------------------------------- */

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

/* -------------------------------------------------------------------------- */
/*                                 Типографика                                */
/* -------------------------------------------------------------------------- */

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export type FontSizeKey = keyof typeof FontSize;

export const LineHeightRatio = 1.45;

/** Готовые пары size/lineHeight для Text. */
export const Typography: Record<FontSizeKey, Pick<TextStyle, 'fontSize' | 'lineHeight'>> = {
  xs: { fontSize: FontSize.xs, lineHeight: Math.round(FontSize.xs * LineHeightRatio) },
  sm: { fontSize: FontSize.sm, lineHeight: Math.round(FontSize.sm * LineHeightRatio) },
  md: { fontSize: FontSize.md, lineHeight: Math.round(FontSize.md * LineHeightRatio) },
  lg: { fontSize: FontSize.lg, lineHeight: Math.round(FontSize.lg * LineHeightRatio) },
  xl: { fontSize: FontSize.xl, lineHeight: Math.round(FontSize.xl * LineHeightRatio) },
  xxl: { fontSize: FontSize.xxl, lineHeight: Math.round(FontSize.xxl * LineHeightRatio) },
  xxxl: { fontSize: FontSize.xxxl, lineHeight: Math.round(FontSize.xxxl * LineHeightRatio) },
};

export const FontWeight: Record<'regular' | 'medium' | 'semibold' | 'bold', TextStyle['fontWeight']> = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

/* -------------------------------------------------------------------------- */
/*                            Отступы / радиусы / тени                        */
/* -------------------------------------------------------------------------- */

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

function makeShadow(height: number, opacity: number, blur: number, elevation: number): ViewStyle {
  return (
    Platform.select<ViewStyle>({
      ios: {
        shadowColor: BrandPalette.navy,
        shadowOffset: { width: 0, height: height },
        shadowOpacity: opacity,
        shadowRadius: blur,
      },
      android: { elevation },
      default: {},
    }) ?? {}
  );
}

export const Shadows = {
  sm: makeShadow(1, 0.08, 2, 2),
  md: makeShadow(2, 0.12, 6, 4),
  lg: makeShadow(4, 0.16, 12, 8),
} as const;

/* -------------------------------------------------------------------------- */
/*                              Layout-метрики                                */
/* -------------------------------------------------------------------------- */

export const Layout = {
  headerHeight: 56,
  tabBarHeight: 60,
  fabSize: 56,
  gutterHorizontal: Spacing.lg,
  maxContentWidth: 720,
  mapDefaultLatitude: 43.2389,
  mapDefaultLongitude: 76.8897,
  mapDefaultDelta: 0.06,
} as const;

/* -------------------------------------------------------------------------- */
/*                            Анимации / z-index                              */
/* -------------------------------------------------------------------------- */

export const Animation = {
  durationFast: 150,
  durationBase: 250,
  durationSlow: 400,
} as const;

export const ZIndex = {
  base: 0,
  header: 10,
  fab: 20,
  tabBar: 30,
  modal: 40,
  overlay: 50,
  toast: 60,
} as const;