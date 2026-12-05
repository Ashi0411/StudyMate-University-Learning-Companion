import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { Input } from '@/components/Input';
import { ScreenContainer } from '@/components/ScreenContainer';
import { PasswordField } from '@/features/auth/PasswordField';
import { spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { signIn } from '@/services/supabase/auth';

export function LoginScreen() {
  const { colors } = useAppTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError(null);
    setLoading(true);
    const result = await signIn(email, password);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.replace('/more');
  }

  return (
    <ScreenContainer edges={['left', 'right', 'bottom']}>
      <Header title="Login" subtitle="Sign in with the email for your StudyMate account." />
      <Card>
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoComplete="email"
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@university.edu"
        />
        <PasswordField
          label="Password"
          value={password}
          onChangeText={setPassword}
          autoComplete="current-password"
          placeholder="Your password"
        />
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Forgot password"
          onPress={() => router.push('/forgot-password')}
          style={styles.link}>
          <AppText variant="caption" style={{ color: colors.primary }}>
            Forgot password
          </AppText>
        </Pressable>
        {error ? <AppText tone="secondary">{error}</AppText> : null}
        <Button label="Login" onPress={() => void submit()} loading={loading} />
        <Button label="Create account" variant="secondary" onPress={() => router.replace('/register')} disabled={loading} />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  link: {
    alignSelf: 'flex-end',
    minHeight: 32,
    justifyContent: 'center',
    marginTop: -spacing.xs,
  },
});
