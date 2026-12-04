import { useEffect, useSyncExternalStore } from 'react';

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

function emailError(email: string) {
  const normalized = normalizeEmail(email);
  if (!normalized || !normalized.includes('@') || normalized.startsWith('@') || normalized.endsWith('@')) {
    return 'Enter a valid email address.';
  }
  return null;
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

export function loadAccounts() {
  if (!loading) {
    loading = readStoredAccounts()
      .then((directory) => {
        if (snapshot.ready) return;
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

export function registerAccount(input: { name: string; email: string; password: string }) {
  const loadingError = requireReady();
  if (loadingError) return loadingError;
  const name = input.name.trim();
  if (!name) return 'Enter your name.';
  const emailProblem = emailError(input.email);
  if (emailProblem) return emailProblem;
  if (input.password.trim().length < 6) return 'Use at least 6 characters for the password.';
  const email = normalizeEmail(input.email);
  if (snapshot.directory.accounts.some((account) => normalizeEmail(account.email) === email)) {
    return 'An account with this email already exists.';
  }
  const account: Account = {
    id: createId(),
    name,
    email,
    password: input.password,
    photo: null,
    studentId: '',
    university: '',
  };
  remember({
    accounts: [...snapshot.directory.accounts, account],
    activeId: account.id,
  });
  return null;
}

export function loginAccount(emailInput: string, password: string) {
  const loadingError = requireReady();
  if (loadingError) return loadingError;
  const emailProblem = emailError(emailInput);
  if (emailProblem) return emailProblem;
  if (!password) return 'Enter your password.';
  const email = normalizeEmail(emailInput);
  const account = snapshot.directory.accounts.find((item) => normalizeEmail(item.email) === email);
  if (!account) return 'No account uses that email.';
  if (account.password !== password) return 'That password does not match.';
  remember({ ...snapshot.directory, activeId: account.id });
  return null;
}

export function logoutAccount() {
  if (!snapshot.ready) return;
  remember({ ...snapshot.directory, activeId: null });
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
  const emailProblem = emailError(profile.email);
  if (emailProblem) return emailProblem;
  const email = normalizeEmail(profile.email);
  const duplicate = snapshot.directory.accounts.some(
    (account) => account.id !== id && normalizeEmail(account.email) === email,
  );
  if (duplicate) return 'Another account already uses this email.';
  const next: Account = {
    ...current,
    name,
    email,
    studentId: profile.studentId.trim(),
    university: profile.university.trim(),
    photo: profile.photo,
  };
  remember({
    ...snapshot.directory,
    accounts: snapshot.directory.accounts.map((account) => (account.id === id ? next : account)),
  });
  return null;
}
