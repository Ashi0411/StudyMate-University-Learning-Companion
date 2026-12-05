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
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function signIn() {
    const result = loginAccount(name, password);
    setError(result);
    if (!result) router.replace('/more');
  }

  return (
    <ScreenContainer edges={['left', 'right', 'bottom']}>
      <Header title="Login" subtitle="Use an account saved on this device." />
      {storageError ? <AppText tone="secondary">{storageError}</AppText> : null}
      <Card>
        <Input label="Name" value={name} onChangeText={setName} autoComplete="name" placeholder="Your name" />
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
