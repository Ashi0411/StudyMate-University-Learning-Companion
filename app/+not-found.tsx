import { Link, Stack } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { ScreenContainer } from '@/components/ScreenContainer';
import { spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

export default function NotFoundScreen() {
  const { colors } = useAppTheme();

  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <ScreenContainer edges={['left', 'right', 'bottom']}>
        <AppText variant="heading">This screen doesn't exist.</AppText>
        <Link href="/" style={styles.link}>
          <AppText variant="label" style={{ color: colors.primary }}>
            Go to dashboard
          </AppText>
        </Link>
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: 48,
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
});
