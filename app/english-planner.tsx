import { Stack } from 'expo-router';

import { EnglishPlannerScreen } from '@/features/english-planner/EnglishPlannerScreen';

export default function EnglishPlannerRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'English Learning Planner' }} />
      <EnglishPlannerScreen />
    </>
  );
}
