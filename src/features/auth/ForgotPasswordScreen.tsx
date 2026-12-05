import { router } from 'expo-router';
import { useState } from 'react';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { Input } from '@/components/Input';
import { ScreenContainer } from '@/components/ScreenContainer';
import { useAppTheme } from '@/hooks/useAppTheme';
import { resetPassword } from '@/services/supabase/auth';

export function ForgotPasswordScreen() {
  const { colors } = useAppTheme();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError(null);
    setNotice(null);
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setLoading(true);
    const result = await resetPassword(email);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setNotice('Check your email for a link to choose a new password.');
  }

  return (
    <ScreenContainer edges={['left', 'right', 'bottom']}>
      <Header title="Forgot password" subtitle="We will email you a link to choose a new password." />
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
        {error ? <AppText tone="secondary">{error}</AppText> : null}
        {notice ? <AppText style={{ color: colors.success }}>{notice}</AppText> : null}
        <Button label="Send reset email" onPress={() => void submit()} loading={loading} />
        <Button label="Back to login" variant="secondary" onPress={() => router.replace('/login')} disabled={loading} />
      </Card>
    </ScreenContainer>
  );
}
