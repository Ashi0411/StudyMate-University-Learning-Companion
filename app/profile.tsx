import { Stack } from 'expo-router';

import { ProfileScreen } from '@/features/profile/ProfileScreen';

export default function ProfileRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'Profile' }} />
      <ProfileScreen />
    </>
  );
}
