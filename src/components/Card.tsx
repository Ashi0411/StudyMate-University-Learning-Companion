import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, shadows, spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

type CardProps = {
  children: ReactNode;
  onPress?: () => void;
  tone?: 'default' | 'highlight';
  style?: StyleProp<ViewStyle>;
};

export function Card({ children, onPress, tone = 'default', style }: CardProps) {
  const { scheme, colors } = useAppTheme();
  const highlight = tone === 'highlight';
  const cardStyle = [
    styles.card,
    scheme === 'light' && !highlight ? shadows.card : null,
    highlight
      ? { backgroundColor: colors.highlight, borderColor: colors.highlight }
      : { backgroundColor: colors.surface, borderColor: colors.border },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed ? styles.pressed : null]}>
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.88,
  },
});
