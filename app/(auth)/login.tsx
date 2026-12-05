import { Stack } from 'expo-router';

import { LoginScreen } from '@/features/auth/LoginScreen';

export default function LoginRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'Login', headerBackVisible: false }} />
      <LoginScreen />
    </>
  );
}
