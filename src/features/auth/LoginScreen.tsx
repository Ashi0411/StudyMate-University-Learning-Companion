import { router } from 'expo-router';
import { useState } from 'react';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { Input } from '@/components/Input';
import { ScreenContainer } from '@/components/ScreenContainer';
import { loginAccount, useAccounts } from '@/features/account/store';

export function LoginScreen() {
  const { ready, error: storageError } = useAccounts();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function signIn() {
    const result = loginAccount(email, password);
    setError(result);
    if (!result) router.replace('/more');
  }

  return (
    <ScreenContainer edges={['left', 'right', 'bottom']}>
      <Header title="Login" subtitle="Use an account saved on this device." />
      {storageError ? <AppText tone="secondary">{storageError}</AppText> : null}
      <Card>
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          placeholder="you@university.edu"
        />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          placeholder="Your password"
        />
        {error ? <AppText tone="secondary">{error}</AppText> : null}
        <Button label="Login" onPress={signIn} disabled={!ready} />
        <Button label="Create account" variant="secondary" onPress={() => router.push('/register')} />
      </Card>
    </ScreenContainer>
  );
}
