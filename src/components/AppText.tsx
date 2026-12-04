import { Text, type TextProps, type TextStyle } from 'react-native';

import { typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

type Variant = keyof typeof typography;
type Tone = 'default' | 'secondary' | 'inverse';

type AppTextProps = TextProps & {
  variant?: Variant;
  tone?: Tone;
};

export function AppText({ variant = 'body', tone = 'default', style, ...props }: AppTextProps) {
  const { colors } = useAppTheme();
  const color =
    tone === 'secondary' ? colors.textSecondary : tone === 'inverse' ? colors.onPrimary : colors.text;

  return (
    <Text
      accessibilityRole={variant === 'title' ? 'header' : undefined}
      style={[typography[variant], { color }, style as TextStyle]}
      {...props}
    />
  );
}
