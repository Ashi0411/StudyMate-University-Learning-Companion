import { useEffect, useSyncExternalStore } from 'react';

import { removeStoredAcademicRecord } from '@/services/storage/academicRecord';
import { emptyAccountDirectory, readStoredAccounts, writeStoredAccounts } from '@/services/storage/accounts';

import type { Account, AccountDirectory, AccountProfile } from './types';

type AccountSnapshot = {
  directory: AccountDirectory;
  ready: boolean;
  error: string | null;
};

const serverDirectory = emptyAccountDirectory();
const serverSnapshot: AccountSnapshot = { directory: serverDirectory, ready: false, error: null };
let snapshot: AccountSnapshot = serverSnapshot;
const listeners = new Set<() => void>();
let loading: Promise<void> | null = null;

function emit(next: AccountSnapshot) {
  snapshot = next;
  for (const listener of listeners) listener();
}

function remember(directory: AccountDirectory) {
  emit({ directory, ready: true, error: null });
  void writeStoredAccounts(directory).catch(() => {
    if (snapshot.directory !== directory) return;
    emit({
      directory,
      ready: true,
      error: 'The account is updated here, but it could not be saved on this device.',
    });
  });
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function subscribeAccounts(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAccountSnapshot() {
  return snapshot;
}

export function getAccountServerSnapshot() {
  return serverSnapshot;
}

const ashiPassword = 'ashii2004';

function isAshi(account: Account) {
  return normalizeEmail(account.email) === 'ashi@university.edu' || account.name.trim().toLowerCase() === 'ashi';
}

function signedInAsAshi(directory: AccountDirectory): AccountDirectory {
  const existing = directory.accounts.find(isAshi);
  if (!existing && directory.accounts.length > 0) return directory;
  const account: Account = existing
    ? {
        ...existing,
        name: existing.name.trim() || 'Ashi',
        password: ashiPassword,
        university: existing.university.trim() || 'University of Colombo',
      }
    : {
        id: 'ashi',
        name: 'Ashi',
        email: '',
        password: ashiPassword,
        photo: null,
        studentId: '',
        university: 'University of Colombo',
      };
  const unchanged =
    existing !== undefined &&
    existing.name === account.name &&
    existing.password === account.password &&
    existing.university === account.university;
  const accounts = unchanged
    ? directory.accounts
    : existing
      ? directory.accounts.map((item) => (item.id === existing.id ? account : item))
      : [...directory.accounts, account];
  const activeId =
    directory.activeId && accounts.some((item) => item.id === directory.activeId) ? directory.activeId : account.id;
  if (accounts === directory.accounts && activeId === directory.activeId) return directory;
  return { accounts, activeId };
}

export function loadAccounts() {
  if (!loading) {
    loading = readStoredAccounts()
      .then((directory) => {
        if (snapshot.ready) return;
        const next = signedInAsAshi(directory);
        if (next !== directory) {
          remember(next);
          return;
        }
        emit({ directory, ready: true, error: null });
      })
      .catch(() => {
        emit({
          directory: emptyAccountDirectory(),
          ready: true,
          error: 'Saved accounts could not be read.',
        });
      });
  }
  return loading;
}

export function useAccounts() {
  const current = useSyncExternalStore(subscribeAccounts, getAccountSnapshot, getAccountServerSnapshot);

  useEffect(() => {
    void loadAccounts();
  }, []);

  const active = current.directory.accounts.find((account) => account.id === current.directory.activeId) ?? null;
  return {
    ready: current.ready,
    error: current.error,
    accounts: current.directory.accounts,
    activeId: current.directory.activeId,
    active,
  };
}

function requireReady() {
  if (!snapshot.ready) return 'Accounts are still loading.';
  return null;
}

export function registerAccount(input: { name: string; password: string; university?: string }) {
  const loadingError = requireReady();
  if (loadingError) return loadingError;
  const name = input.name.trim();
  if (!name) return 'Enter your name.';
  if (input.password.trim().length < 6) return 'Use at least 6 characters for the password.';
  const duplicate = snapshot.directory.accounts.some(
    (account) => account.name.trim().toLowerCase() === name.toLowerCase(),
  );
  if (duplicate) return 'An account with this name already exists.';
  const account: Account = {
    id: createId(),
    name,
    email: '',
    password: input.password,
    photo: null,
    studentId: '',
    university: input.university?.trim() ?? '',
  };
  remember({
    accounts: [...snapshot.directory.accounts, account],
    activeId: account.id,
  });
  return null;
}

export function loginAccount(nameInput: string, password: string) {
  const loadingError = requireReady();
  if (loadingError) return loadingError;
  const name = nameInput.trim().toLowerCase();
  if (!name) return 'Enter your name.';
  if (!password) return 'Enter your password.';
  const account = snapshot.directory.accounts.find((item) => item.name.trim().toLowerCase() === name);
  if (!account) return 'No account uses that name.';
  if (account.password !== password) return 'That password does not match.';
  remember({ ...snapshot.directory, activeId: account.id });
  return null;
}

export function logoutAccount() {
  if (!snapshot.ready) return;
  remember({ ...snapshot.directory, activeId: null });
}

export function deleteAccount(id: string) {
  const loadingError = requireReady();
  if (loadingError) return loadingError;
  const account = snapshot.directory.accounts.find((item) => item.id === id);
  if (!account) return 'That account is no longer on this device.';
  const accounts = snapshot.directory.accounts.filter((item) => item.id !== id);
  const activeId = snapshot.directory.activeId === id ? (accounts[0]?.id ?? null) : snapshot.directory.activeId;
  remember({ accounts, activeId });
  void removeStoredAcademicRecord(id).catch(() => {
    if (snapshot.directory.accounts.some((item) => item.id === id)) return;
    emit({
      directory: snapshot.directory,
      ready: true,
      error: 'The account was removed, but its saved grades could not be cleared.',
    });
  });
  return null;
}

export function switchAccount(id: string) {
  const loadingError = requireReady();
  if (loadingError) return loadingError;
  const account = snapshot.directory.accounts.find((item) => item.id === id);
  if (!account) return 'That account is no longer on this device.';
  remember({ ...snapshot.directory, activeId: account.id });
  return null;
}

export function updateAccount(id: string, profile: AccountProfile) {
  const loadingError = requireReady();
  if (loadingError) return loadingError;
  const current = snapshot.directory.accounts.find((account) => account.id === id);
  if (!current) return 'That account is no longer on this device.';
  const name = profile.name.trim();
  if (!name) return 'Enter your name.';
  const duplicate = snapshot.directory.accounts.some(
    (account) => account.id !== id && account.name.trim().toLowerCase() === name.toLowerCase(),
  );
  if (duplicate) return 'Another account already uses this name.';
  const next: Account = {
    ...current,
    name,
    university: profile.university.trim(),
    photo: profile.photo,
  };
  remember({
    ...snapshot.directory,
    accounts: snapshot.directory.accounts.map((account) => (account.id === id ? next : account)),
  });
  return null;
}
