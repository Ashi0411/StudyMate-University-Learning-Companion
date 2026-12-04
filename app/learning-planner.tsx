import { Stack } from 'expo-router';

import { LearningPlannerScreen } from '@/features/learning-planner/LearningPlannerScreen';

export default function LearningPlannerRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'AI Learning Planner' }} />
      <LearningPlannerScreen />
    </>
  );
}
