import Colors from '@/constants/Colors';
import { setAppearance, useAppearance, type AppearanceScheme } from '@/features/appearance/store';

export function useAppTheme() {
  const scheme = useAppearance();
  return {
    scheme,
    colors: Colors[scheme],
    setScheme: (next: AppearanceScheme) => setAppearance(next),
  };
}
