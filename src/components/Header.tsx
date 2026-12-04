import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

type HeaderProps = {
  title: string;
  subtitle?: string;
};

export function Header({ title, subtitle }: HeaderProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.header}>
      <View style={[styles.mark, { backgroundColor: colors.accent }]} />
      <AppText variant="title">{title}</AppText>
      {subtitle ? <AppText tone="secondary">{subtitle}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
  },
  mark: {
    width: 36,
    height: 4,
    borderRadius: radius.pill,
  },
});
