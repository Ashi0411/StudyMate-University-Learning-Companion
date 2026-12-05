import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { supabase } from '@/services/supabase/client';

export type AuthStatus = 'loading' | 'authenticated' | 'signed-out';

export function useAuthSession(): AuthStatus {
  const [status, setStatus] = useState<AuthStatus>('loading');

  useEffect(() => {
    if (Platform.OS === 'web' && typeof window === 'undefined') return;
    if (!supabase) {
      setStatus('signed-out');
      return;
    }

    let active = true;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setStatus(session ? 'authenticated' : 'signed-out');
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return status;
}
