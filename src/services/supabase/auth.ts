import type { AuthError, Session, User } from '@supabase/supabase-js';

import { requireSupabase, supabase, supabaseConfigError } from '@/services/supabase/client';

export type AuthUser = {
  id: string;
  email: string | null;
  fullName: string | null;
};

export type AuthSession = {
  user: AuthUser;
  expiresAt: number | null;
};

export type AuthSuccess<T> = {
  ok: true;
  data: T;
};

export type AuthFailure = {
  ok: false;
  error: string;
};

export type AuthResult<T> = AuthSuccess<T> | AuthFailure;

export type SignUpResult = {
  user: AuthUser;
  session: AuthSession | null;
  needsEmailVerification: boolean;
};

function failure(error: string): AuthFailure {
  return { ok: false, error };
}

function fromAuthError(error: AuthError): AuthFailure {
  if (error.code === 'email_not_confirmed') {
    return failure('Confirm your email first. Open the verification link, then sign in.');
  }
  return failure(error.message || 'Authentication failed.');
}

function unavailable(): AuthFailure | null {
  if (supabase) return null;
  return failure(supabaseConfigError ?? 'Supabase is not configured.');
}

function readFullName(user: User) {
  const metadata = user.user_metadata;
  if (!metadata || typeof metadata !== 'object') return null;
  const record = metadata as Record<string, unknown>;
  const value = record.full_name ?? record.fullName;
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function toUser(user: User): AuthUser {
  return {
    id: user.id,
    email: user.email ?? null,
    fullName: readFullName(user),
  };
}

function toSession(session: Session): AuthSession {
  return {
    user: toUser(session.user),
    expiresAt: session.expires_at ?? null,
  };
}

function emailError(email: string) {
  const value = email.trim().toLowerCase();
  if (!value || !value.includes('@')) return 'Enter a valid email address.';
  return null;
}

export async function signUp(email: string, password: string, fullName: string): Promise<AuthResult<SignUpResult>> {
  const unavailableResult = unavailable();
  if (unavailableResult) return unavailableResult;
  const invalidEmail = emailError(email);
  if (invalidEmail) return failure(invalidEmail);
  const name = fullName.trim();
  if (!name) return failure('Enter your name.');
  if (password.length < 6) return failure('Use at least 6 characters for the password.');

  const { data, error } = await requireSupabase().auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: { full_name: name },
    },
  });
  if (error) return fromAuthError(error);
  if (!data.user) return failure('The account could not be created.');

  return {
    ok: true,
    data: {
      user: toUser(data.user),
      session: data.session ? toSession(data.session) : null,
      needsEmailVerification: data.session === null,
    },
  };
}

export async function signIn(email: string, password: string): Promise<AuthResult<AuthSession>> {
  const unavailableResult = unavailable();
  if (unavailableResult) return unavailableResult;
  const invalidEmail = emailError(email);
  if (invalidEmail) return failure(invalidEmail);
  if (!password) return failure('Enter your password.');

  const { data, error } = await requireSupabase().auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) return fromAuthError(error);
  if (!data.session) return failure('Sign-in did not return a session.');
  return { ok: true, data: toSession(data.session) };
}

export async function signOut(): Promise<AuthResult<null>> {
  const unavailableResult = unavailable();
  if (unavailableResult) return unavailableResult;
  const { error } = await requireSupabase().auth.signOut();
  if (error) return fromAuthError(error);
  return { ok: true, data: null };
}

export async function getCurrentSession(): Promise<AuthResult<AuthSession | null>> {
  const unavailableResult = unavailable();
  if (unavailableResult) return unavailableResult;
  const { data, error } = await requireSupabase().auth.getSession();
  if (error) return fromAuthError(error);
  return { ok: true, data: data.session ? toSession(data.session) : null };
}

function isSignedOut(error: AuthError) {
  return error.name === 'AuthSessionMissingError' || error.message.toLowerCase().includes('auth session missing');
}

export async function getCurrentUser(): Promise<AuthResult<AuthUser | null>> {
  const unavailableResult = unavailable();
  if (unavailableResult) return unavailableResult;
  const { data, error } = await requireSupabase().auth.getUser();
  if (error) return isSignedOut(error) ? { ok: true, data: null } : fromAuthError(error);
  return { ok: true, data: data.user ? toUser(data.user) : null };
}

export async function resetPassword(email: string): Promise<AuthResult<null>> {
  const unavailableResult = unavailable();
  if (unavailableResult) return unavailableResult;
  const invalidEmail = emailError(email);
  if (invalidEmail) return failure(invalidEmail);

  const { error } = await requireSupabase().auth.resetPasswordForEmail(email.trim().toLowerCase());
  if (error) return fromAuthError(error);
  return { ok: true, data: null };
}
