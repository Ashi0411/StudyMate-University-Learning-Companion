import { Platform, type ViewStyle } from 'react-native';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 12,
  md: 18,
  lg: 26,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 40, lineHeight: 46, fontWeight: '700' as const },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  label: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
} as const;

export const control = {
  minHeight: 48,
} as const;

const cardShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#6B5B8A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
  },
  android: { elevation: 2 },
  default: { boxShadow: '0px 10px 24px rgba(107, 91, 138, 0.1)' },
}) ?? {};

const buttonShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
  },
  android: { elevation: 2 },
  default: { boxShadow: '0px 8px 16px rgba(109, 40, 217, 0.16)' },
}) ?? {};

export const shadows = {
  card: cardShadow,
  button: buttonShadow,
} as const;
