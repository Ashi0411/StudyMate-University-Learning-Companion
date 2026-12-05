import { Stack } from 'expo-router';

import { ForgotPasswordScreen } from '@/features/auth/ForgotPasswordScreen';

export default function ForgotPasswordRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'Forgot password', headerBackVisible: false }} />
      <ForgotPasswordScreen />
    </>
  );
}
