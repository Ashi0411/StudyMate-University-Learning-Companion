import { Stack } from 'expo-router';

import { RegisterScreen } from '@/features/auth/RegisterScreen';

export default function RegisterRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'Register', headerBackVisible: false }} />
      <RegisterScreen />
    </>
  );
}
