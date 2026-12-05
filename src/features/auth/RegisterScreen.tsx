import { router } from 'expo-router';
import { useState } from 'react';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { Input } from '@/components/Input';
import { ScreenContainer } from '@/components/ScreenContainer';
import { registerAccount, useAccounts } from '@/features/account/store';

export function RegisterScreen() {
  const { ready, error: storageError } = useAccounts();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [university, setUniversity] = useState('');
  const [error, setError] = useState<string | null>(null);

  function createAccount() {
    const result = registerAccount({ name, password, university });
    setError(result);
    if (!result) router.replace('/more');
  }

  return (
    <ScreenContainer edges={['left', 'right', 'bottom']}>
      <Header title="Create account" subtitle="This account stays on this device." />
      {storageError ? <AppText tone="secondary">{storageError}</AppText> : null}
      <Card>
        <Input label="Name" value={name} onChangeText={setName} placeholder="Your name" autoComplete="name" />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="new-password"
          placeholder="At least 6 characters"
        />
        <Input label="University" value={university} onChangeText={setUniversity} placeholder="Optional" />
        {error ? <AppText tone="secondary">{error}</AppText> : null}
        <Button label="Create account" onPress={createAccount} disabled={!ready} />
        <Button label="Login" variant="secondary" onPress={() => router.push('/login')} />
      </Card>
    </ScreenContainer>
  );
}
