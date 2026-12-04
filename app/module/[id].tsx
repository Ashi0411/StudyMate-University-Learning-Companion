import { useLocalSearchParams } from 'expo-router';

import { ModuleDetailScreen } from '@/features/academics/ModuleDetailScreen';

export default function ModuleRoute() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  return <ModuleDetailScreen moduleId={id ?? null} />;
}
