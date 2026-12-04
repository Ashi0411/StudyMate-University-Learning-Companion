import { Stack } from 'expo-router';

import { GpaScreen } from '@/features/gpa/GpaScreen';

export default function GpaRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'GPA Calculator' }} />
      <GpaScreen />
    </>
  );
}
