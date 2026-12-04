import Colors from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

export function useAppTheme() {
  const scheme = useColorScheme();
  return { scheme, colors: Colors[scheme] };
}
