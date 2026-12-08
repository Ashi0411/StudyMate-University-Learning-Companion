import { Platform } from 'react-native';

import { initialAcademicRecord } from '@/features/academics/initialRecord';
import { emptyAcademicRecord, parseAcademicRecord } from '@/features/academics/records';
import type { AcademicRecord } from '@/features/academics/types';

const legacyKey = 'studymate-academic-record';
const ownerKey = 'studymate-academic-record-owner';
const installedKey = 'studymate-results-2026-10-28';

function accountKey(accountId: string) {
  return `${legacyKey}-${accountId}`;
}

function webStorage() {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

async function readNative(key: string) {
  const { File, Paths } = await import('expo-file-system');
  const file = new File(Paths.document, `${key}.json`);
  if (!file.exists) return null;
  return file.text();
}

async function writeNative(key: string, value: string) {
  const { File, Paths } = await import('expo-file-system');
  const file = new File(Paths.document, `${key}.json`);
  if (!file.exists) file.create();
  await file.write(value);
}

async function readRaw(key: string) {
  if (Platform.OS === 'web') return webStorage()?.getItem(key) ?? null;
  return readNative(key);
}

async function writeRaw(key: string, value: string) {
  if (Platform.OS === 'web') {
    const storage = webStorage();
    if (!storage) throw new Error('This browser cannot store academic records.');
    storage.setItem(key, value);
    return;
  }
  await writeNative(key, value);
}

function parseRaw(raw: string | null): AcademicRecord {
  if (!raw) return emptyAcademicRecord();
  try {
    return parseAcademicRecord(JSON.parse(raw) as unknown);
  } catch {
    return emptyAcademicRecord();
  }
}

function hasAcademicData(record: AcademicRecord) {
  return record.modules.length > 0 || record.activities.length > 0 || (record.removedModuleIds?.length ?? 0) > 0;
}

function storageKey(accountId: string | null) {
  return accountId ? accountKey(accountId) : legacyKey;
}

async function installRecord(accountId: string | null) {
  const record = initialAcademicRecord();
  await writeRaw(storageKey(accountId), JSON.stringify(record));
  await writeRaw(installedKey, '1');
  return record;
}

export async function readStoredAcademicRecord(accountId: string | null): Promise<AcademicRecord> {
  if (!(await readRaw(installedKey))) return installRecord(accountId);

  if (!accountId) return parseRaw(await readRaw(legacyKey));

  const savedRaw = await readRaw(accountKey(accountId));
  const saved = parseRaw(savedRaw);
  if (savedRaw && hasAcademicData(saved)) return saved;

  const owner = await readRaw(ownerKey);
  if (owner && owner !== accountId) return saved;

  const legacy = parseRaw(await readRaw(legacyKey));
  if (!hasAcademicData(legacy)) return saved;

  await writeRaw(accountKey(accountId), JSON.stringify(legacy));
  await writeRaw(ownerKey, accountId);
  return legacy;
}

export async function writeStoredAcademicRecord(accountId: string | null, record: AcademicRecord) {
  await writeRaw(storageKey(accountId), JSON.stringify(record));
}

export async function removeStoredAcademicRecord(accountId: string) {
  const key = accountKey(accountId);
  if (Platform.OS === 'web') {
    webStorage()?.removeItem(key);
    return;
  }
  const { File, Paths } = await import('expo-file-system');
  const file = new File(Paths.document, `${key}.json`);
  if (file.exists) file.delete();
}
