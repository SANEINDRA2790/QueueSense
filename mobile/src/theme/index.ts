import { Platform, TextStyle, ViewStyle } from 'react-native';

export const colors = {
  // Brand
  primary: '#0B1F3A',
  primaryLight: '#163156',
  accent: '#1E6BFF',
  accentPressed: '#1554D1',
  accentSoft: '#EAF1FF',
  accentBorder: '#C7DBFF',

  // Surfaces
  background: '#F5F7FA',
  surface: '#FFFFFF',
  surfaceMuted: '#F0F3F8',
  border: '#E4E9F2',
  borderSubtle: '#EEF2F7',

  // Text
  textPrimary: '#0B1F3A',
  textSecondary: '#4E5D73',
  textMuted: '#7B889C',
  textInverse: '#FFFFFF',

  // Semantic statuses
  success: '#129A61',
  successSoft: '#E8F7F0',
  warning: '#C97A0D',
  warningSoft: '#FEF4E6',
  danger: '#D93848',
  dangerSoft: '#FCECEE',
  info: '#1E6BFF',
  infoSoft: '#EAF1FF',

  // Tab bar & overlays
  tabInactive: '#8A96A8',
  overlay: 'rgba(11, 31, 58, 0.45)',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 9999,
} as const;

export const typography: Record<string, TextStyle> = {
  display: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: colors.textPrimary,
  },
  h1: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  h2: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  h3: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: -0.2,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    color: colors.textSecondary,
  },
  bodyMedium: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: colors.textMuted,
  },
  micro: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    letterSpacing: 0.4,
    color: colors.textMuted,
  },
  tabularNumber: {
    fontVariant: ['tabular-nums'],
  },
};

export const shadows: Record<'card' | 'elevated' | 'subtle', ViewStyle> = {
  subtle: Platform.select({
    ios: {
      shadowColor: '#0B1F3A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 4,
    },
    android: {
      elevation: 1,
    },
    default: {},
  }) as ViewStyle,
  card: Platform.select({
    ios: {
      shadowColor: '#0B1F3A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
    android: {
      elevation: 3,
    },
    default: {},
  }) as ViewStyle,
  elevated: Platform.select({
    ios: {
      shadowColor: '#0B1F3A',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.1,
      shadowRadius: 20,
    },
    android: {
      elevation: 6,
    },
    default: {},
  }) as ViewStyle,
};

export const theme = {
  colors,
  spacing,
  radii,
  typography,
  shadows,
} as const;

export type AppTheme = typeof theme;
