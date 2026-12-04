import { useLocalSearchParams } from 'expo-router';

import { SemesterScreen } from '@/features/academics/SemesterScreen';
import { parseSemesterParam, parseYearParam } from '@/features/academics/records';

export default function SemesterRoute() {
  const params = useLocalSearchParams<{ year: string; term: string }>();
  return <SemesterScreen year={parseYearParam(params.year)} semester={parseSemesterParam(params.term)} />;
}
