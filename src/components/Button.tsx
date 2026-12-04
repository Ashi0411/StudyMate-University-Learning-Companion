import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { AppText } from '@/components/AppText';
import { control, radius, shadows, spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

type ButtonProps = Omit<PressableProps, 'style' | 'children' | 'accessibilityLabel'> & {
  label: string;
  accessibilityLabel?: string;
  variant?: 'primary' | 'secondary';
  size?: 'regular' | 'compact';
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  accessibilityLabel,
  variant = 'primary',
  size = 'regular',
  loading = false,
  style,
  disabled,
  ...props
}: ButtonProps) {
  const { scheme, colors } = useAppTheme();
  const primary = variant === 'primary';
  const compact = size === 'compact';
  const inactive = Boolean(disabled || loading);

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        compact ? styles.compact : null,
        primary && scheme === 'light' && !inactive ? shadows.button : null,
        {
          backgroundColor: primary ? colors.primary : colors.muted,
          borderColor: primary ? colors.primary : colors.border,
          opacity: disabled ? 0.5 : pressed && !loading ? 0.92 : 1,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={primary ? colors.onPrimary : colors.primary}
        />
      ) : null}
      <AppText
        variant={compact ? 'caption' : 'label'}
        tone={primary ? 'inverse' : 'default'}
        style={primary ? { fontWeight: '600' } : { color: colors.primary, fontWeight: '600' }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: control.minHeight,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  compact: {
    minHeight: 36,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
  },
});
