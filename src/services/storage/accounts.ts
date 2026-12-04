import { Platform } from 'react-native';

import type { Account, AccountDirectory } from '@/features/account/types';

const storageKey = 'studymate-accounts';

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

function isAccount(value: unknown): value is Account {
  if (!value || typeof value !== 'object') return false;
  const account = value as Account;
  return (
    typeof account.id === 'string' &&
    account.id.length > 0 &&
    typeof account.name === 'string' &&
    account.name.trim().length > 0 &&
    typeof account.email === 'string' &&
    account.email.includes('@') &&
    typeof account.password === 'string' &&
    account.password.length > 0 &&
    (account.photo === null || typeof account.photo === 'string') &&
    typeof account.studentId === 'string' &&
    typeof account.university === 'string'
  );
}

export function emptyAccountDirectory(): AccountDirectory {
  return { accounts: [], activeId: null };
}

export function parseAccountDirectory(value: unknown): AccountDirectory {
  if (!value || typeof value !== 'object') return emptyAccountDirectory();
  const directory = value as AccountDirectory;
  const accounts = Array.isArray(directory.accounts) ? directory.accounts.filter(isAccount) : [];
  const activeId = accounts.some((account) => account.id === directory.activeId) ? directory.activeId : null;
  return { accounts, activeId };
}

function parseRaw(raw: string | null) {
  if (!raw) return emptyAccountDirectory();
  try {
    return parseAccountDirectory(JSON.parse(raw) as unknown);
  } catch {
    return emptyAccountDirectory();
  }
}

export async function readStoredAccounts(): Promise<AccountDirectory> {
  if (Platform.OS === 'web') return parseRaw(webStorage()?.getItem(storageKey) ?? null);
  return parseRaw(await readNative());
}

export async function writeStoredAccounts(directory: AccountDirectory) {
  const value = JSON.stringify(directory);
  if (Platform.OS === 'web') {
    const storage = webStorage();
    if (!storage) throw new Error('This browser cannot store accounts.');
    storage.setItem(storageKey, value);
    return;
  }
  await writeNative(value);
}
