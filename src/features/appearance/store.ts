import { useEffect, useSyncExternalStore } from 'react';
import { Appearance, Platform } from 'react-native';

export type AppearanceScheme = 'light' | 'dark';

const storageKey = 'studymate-appearance';

let scheme: AppearanceScheme = 'light';
let touched = false;
let loading = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getAppearance() {
  return scheme;
}

function systemScheme(): AppearanceScheme {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}

function apply(next: AppearanceScheme) {
  if (scheme === next) return;
  scheme = next;
  emit();
}

async function readStored() {
  if (Platform.OS === 'web') {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(storageKey);
  }
  const { File, Paths } = await import('expo-file-system');
  const file = new File(Paths.document, `${storageKey}.json`);
  if (!file.exists) return null;
  const raw = await file.text();
  try {
    const parsed = JSON.parse(raw) as unknown;
    return typeof parsed === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

async function persist(next: AppearanceScheme) {
  if (Platform.OS === 'web') {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(storageKey, next);
    return;
  }
  const { File, Paths } = await import('expo-file-system');
  const file = new File(Paths.document, `${storageKey}.json`);
  if (!file.exists) file.create();
  await file.write(JSON.stringify(next));
}

export function setAppearance(next: AppearanceScheme) {
  touched = true;
  apply(next);
  void persist(next).catch(() => undefined);
}

export async function loadAppearance() {
  if (loading || touched) return;
  loading = true;
  try {
    const stored = await readStored();
    if (touched) return;
    const next = stored === 'light' || stored === 'dark' ? stored : systemScheme();
    apply(next);
  } catch {
    if (!touched) apply(systemScheme());
  } finally {
    loading = false;
  }
}

export function useAppearance() {
  const value = useSyncExternalStore(subscribe, getAppearance, () => 'light' as AppearanceScheme);

  useEffect(() => {
    void loadAppearance();
  }, []);

  return value;
}
