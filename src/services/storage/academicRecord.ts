import { Platform } from 'react-native';

import { parseAcademicRecord } from '@/features/academics/records';
import type { AcademicRecord } from '@/features/academics/types';

const storageKey = 'studymate-academic-record';

function webStorage() {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

async function readNative() {
  const { File, Paths } = await import('expo-file-system');
  const file = new File(Paths.document, `${storageKey}.json`);
  if (!file.exists) return null;
  return file.text();
}

async function writeNative(value: string) {
  const { File, Paths } = await import('expo-file-system');
  const file = new File(Paths.document, `${storageKey}.json`);
  if (!file.exists) file.create();
  await file.write(value);
}

function parseRaw(raw: string | null) {
  if (!raw) return parseAcademicRecord(null);
  try {
    return parseAcademicRecord(JSON.parse(raw) as unknown);
  } catch {
    return parseAcademicRecord(null);
  }
}

export async function readStoredAcademicRecord(): Promise<AcademicRecord> {
  if (Platform.OS === 'web') {
    return parseRaw(webStorage()?.getItem(storageKey) ?? null);
  }
  return parseRaw(await readNative());
}

export async function writeStoredAcademicRecord(record: AcademicRecord) {
  const value = JSON.stringify(record);
  if (Platform.OS === 'web') {
    const storage = webStorage();
    if (!storage) throw new Error('This browser cannot store academic records.');
    storage.setItem(storageKey, value);
    return;
  }
  await writeNative(value);
}
