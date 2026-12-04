import { useEffect, useState } from 'react';

// The server and the first client render both use light so hydration matches.
// The system preference is applied after mount.
export function useColorScheme() {
  const [scheme, setScheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => setScheme(media.matches ? 'dark' : 'light');
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);

  return scheme;
}
