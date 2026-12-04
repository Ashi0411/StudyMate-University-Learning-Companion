import { Stack } from 'expo-router';

import { TimetableScreen } from '@/features/timetable/TimetableScreen';

export default function TimetableRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'Timetable' }} />
      <TimetableScreen />
    </>
  );
}
