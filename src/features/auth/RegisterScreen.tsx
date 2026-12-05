import { router } from 'expo-router';
import { useState } from 'react';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { Input } from '@/components/Input';
import { ScreenContainer } from '@/components/ScreenContainer';
import { PasswordField } from '@/features/auth/PasswordField';
import { useAppTheme } from '@/hooks/useAppTheme';
import { signUp } from '@/services/supabase/auth';

export function RegisterScreen() {
  const { colors } = useAppTheme();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError(null);
    setNotice(null);
    if (!fullName.trim()) {
      setError('Enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Use at least 6 characters for the password.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setLoading(true);
    const result = await signUp(email, password, fullName);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (result.data.needsEmailVerification) {
      setNotice('Account created. Check your email and open the verification link before you sign in.');
      return;
    }
    router.replace('/more');
  }

  return (
    <ScreenContainer edges={['left', 'right', 'bottom']}>
      <Header title="Create account" subtitle="Use the same email on your laptop and your phone." />
      <Card>
        <Input label="Full name" value={fullName} onChangeText={setFullName} autoComplete="name" placeholder="Your name" />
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
          autoComplete="new-password"
          placeholder="At least 6 characters"
        />
        <PasswordField
          label="Confirm password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          autoComplete="new-password"
          placeholder="Repeat your password"
        />
        {error ? <AppText tone="secondary">{error}</AppText> : null}
        {notice ? <AppText style={{ color: colors.success }}>{notice}</AppText> : null}
        <Button label="Create account" onPress={() => void submit()} loading={loading} />
        <Button label="Login" variant="secondary" onPress={() => router.replace('/login')} disabled={loading} />
      </Card>
    </ScreenContainer>
  );
}
