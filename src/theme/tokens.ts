import { Platform, TextStyle } from 'react-native';

export const COLORS = {
  // Brand / Navy
  navy: '#072247',
  navyHover: '#0c2f61',
  navyDarkest: '#04142b',
  navyMuted: '#12366b',
  navyTextMuted: '#94a3b8',

  // Backgrounds & Surfaces
  background: '#f8fafc',
  surface: '#ffffff',
  surfaceSubtle: '#f1f5f9',
  border: '#e2e8f0',
  borderStrong: '#cbd5e1',

  // Text
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#64748b',
  textInverse: '#ffffff',

  // Semantic
  emerald: '#10b981',
  emeraldDark: '#059669',
  emeraldSoft: '#ecfdf5',
  emeraldBorder: '#a7f3d0',

  rose: '#ef4444',
  roseAlt: '#f43f5e',
  roseSoft: '#fff1f2',
  roseBorder: '#fecdd3',

  amber: '#f59e0b',
  amberDark: '#d97706',
  amberSoft: '#fffbeb',
  amberBorder: '#fde68a',

  blue: '#2563eb',
  blueSoft: '#eff6ff',
  indigo: '#4f46e5',
  purple: '#7c3aed',
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 9999,
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const FONTS = {
  regular: Platform.select({
    web: 'Inter_400Regular, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    default: 'Inter_400Regular',
  }),
  medium: Platform.select({
    web: 'Inter_500Medium, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    default: 'Inter_500Medium',
  }),
  semibold: Platform.select({
    web: 'Inter_600SemiBold, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    default: 'Inter_600SemiBold',
  }),
  bold: Platform.select({
    web: 'Inter_700Bold, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    default: 'Inter_700Bold',
  }),
} as const;

export const TABULAR_NUMS: TextStyle = {
  fontVariant: ['tabular-nums'],
};

export const SHADOWS = {
  card: Platform.select({
    web: {
      boxShadow: '0 1px 3px rgba(7, 34, 71, 0.04), 0 1px 2px rgba(7, 34, 71, 0.02)',
    } as any,
    default: {
      shadowColor: '#072247',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
      elevation: 2,
    },
  }),
  elevated: Platform.select({
    web: {
      boxShadow: '0 10px 25px -5px rgba(7, 34, 71, 0.12), 0 8px 10px -6px rgba(7, 34, 71, 0.06)',
    } as any,
    default: {
      shadowColor: '#072247',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.14,
      shadowRadius: 12,
      elevation: 6,
    },
  }),
};

export const BREAKPOINTS = {
  tablet: 768,
  desktop: 1024,
} as const;
