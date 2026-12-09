import { useEffect, useSyncExternalStore } from 'react';

import { useAccounts } from '@/features/account/store';
import { supabase } from '@/services/supabase/client';
import {
  mergeAcademicRecords,
  pullAcademicRecord,
  pushAcademicRecord,
  sameAcademicRecord,
} from '@/services/supabase/recordSync';
import { readStoredAcademicRecord, writeStoredAcademicRecord } from '@/services/storage/academicRecord';

import { emptyAcademicRecord, lectureRemovalKey, moduleDraftError, nextLectureTitle, parseCredits } from './records';
import type {
  AcademicActivity,
  AcademicRecord,
  GradeLetter,
  Module,
  ModuleDraft,
  ReadingStatus,
  SemesterNumber,
  YearNumber,
} from './types';

type AcademicSnapshot = {
  record: AcademicRecord;
  ready: boolean;
  error: string | null;
};

const serverRecord = emptyAcademicRecord();
const serverSnapshot: AcademicSnapshot = { record: serverRecord, ready: false, error: null };
let snapshot: AcademicSnapshot = serverSnapshot;
const listeners = new Set<() => void>();
let boundAccountId: string | null = null;
let loadedAccountId: string | null | undefined;
let generation = 0;
let acceptCloudPush = false;
let pendingCloud: AcademicRecord | null = null;
let cloudTimer: ReturnType<typeof setTimeout> | null = null;

function emit(next: AcademicSnapshot) {
  snapshot = next;
  for (const listener of listeners) listener();
}

function remember(record: AcademicRecord) {
  const accountId = boundAccountId;
  emit({ record, ready: true, error: null });
  void writeStoredAcademicRecord(accountId, record).catch(() => {
    if (snapshot.record !== record || boundAccountId !== accountId) return;
    emit({
      record,
      ready: true,
      error: 'Your academic record is updated here, but it could not be saved on this device.',
    });
  });
  if (acceptCloudPush) scheduleCloudPush(record);
}

function scheduleCloudPush(record: AcademicRecord) {
  pendingCloud = record;
  if (cloudTimer) return;
  cloudTimer = setTimeout(() => {
    cloudTimer = null;
    const next = pendingCloud;
    pendingCloud = null;
    if (next) void sendToCloud(next);
  }, 700);
}

async function sendToCloud(record: AcademicRecord) {
  const accountId = boundAccountId;
  const pulled = await pullAcademicRecord();
  if (boundAccountId !== accountId) return;
  if (pulled.state === 'error' || pulled.state === 'signed-out') return;
  const base = snapshot.ready ? snapshot.record : record;
  const merged = pulled.state === 'ready' ? mergeAcademicRecords(base, pulled.record) : base;
  const saved = await pushAcademicRecord(merged);
  if (!saved || boundAccountId !== accountId || snapshot.record !== base) return;
  if (sameAcademicRecord(merged, base)) return;
  acceptCloudPush = false;
  emit({ record: merged, ready: true, error: null });
  await writeStoredAcademicRecord(accountId, merged).catch(() => undefined);
  acceptCloudPush = true;
}

async function applyCloud(accountId: string | null, request: number, local: AcademicRecord) {
  const pulled = await pullAcademicRecord();
  if (request !== generation || boundAccountId !== accountId) return;
  const base = snapshot.ready ? snapshot.record : local;
  if (pulled.state === 'error' || pulled.state === 'signed-out') {
    acceptCloudPush = false;
    emit({ record: base, ready: true, error: null });
    return;
  }
  const merged = pulled.state === 'ready' ? mergeAcademicRecords(base, pulled.record) : base;
  emit({ record: merged, ready: true, error: null });
  if (!sameAcademicRecord(merged, base)) {
    await writeStoredAcademicRecord(accountId, merged).catch(() => undefined);
    if (request !== generation || boundAccountId !== accountId) return;
  }
  if (pulled.state === 'empty' || !sameAcademicRecord(merged, pulled.record)) {
    await pushAcademicRecord(merged);
  }
  if (request === generation && boundAccountId === accountId) acceptCloudPush = true;
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function withActivity(
  record: AcademicRecord,
  activity: Omit<AcademicActivity, 'id' | 'at'>,
  modules: Module[],
  removedModuleIds: string[] = record.removedModuleIds ?? [],
  removedLectureKeys: string[] = record.removedLectureKeys ?? [],
) {
  const next: AcademicRecord = {
    modules,
    activities: [{ ...activity, id: createId(), at: new Date().toISOString() }, ...record.activities].slice(0, 20),
    removedModuleIds,
    removedLectureKeys,
  };
  remember(next);
}

export function subscribeAcademicRecord(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAcademicSnapshot() {
  return snapshot;
}

export function getAcademicServerSnapshot() {
  return serverSnapshot;
}

export function reloadAcademicRecord(accountId: string | null) {
  if (loadedAccountId === accountId && snapshot.ready && boundAccountId === accountId) {
    return Promise.resolve();
  }
  const request = ++generation;
  boundAccountId = accountId;
  loadedAccountId = accountId;
  acceptCloudPush = false;
  emit({ record: emptyAcademicRecord(), ready: false, error: null });
  return readStoredAcademicRecord(accountId)
    .then((record) => {
      if (request !== generation) return;
      return applyCloud(accountId, request, record);
    })
    .catch(() => {
      if (request !== generation) return;
      acceptCloudPush = false;
      emit({
        record: emptyAcademicRecord(),
        ready: true,
        error: 'Saved academic records could not be read.',
      });
    });
}

if (supabase) {
  supabase.auth.onAuthStateChange((event, session) => {
    if (!session) {
      acceptCloudPush = false;
      return;
    }
    if (event !== 'SIGNED_IN' && event !== 'INITIAL_SESSION') return;
    if (!snapshot.ready) return;
    const accountId = boundAccountId;
    const request = generation;
    const local = snapshot.record;
    setTimeout(() => {
      void applyCloud(accountId, request, local);
    }, 0);
  });
}

export function useAcademicRecord() {
  const accounts = useAccounts();
  const current = useSyncExternalStore(
    subscribeAcademicRecord,
    getAcademicSnapshot,
    getAcademicServerSnapshot,
  );

  useEffect(() => {
    if (!accounts.ready) return;
    void reloadAcademicRecord(accounts.activeId);
  }, [accounts.ready, accounts.activeId]);

  return current;
}

function requireReady() {
  if (!snapshot.ready) return 'Academic records are still loading.';
  return null;
}

export function addModule(year: YearNumber, semester: SemesterNumber, draft: ModuleDraft) {
  const loadingError = requireReady();
  if (loadingError) return loadingError;
  const error = moduleDraftError(draft, snapshot.record.modules, year, semester);
  if (error) return error;
  const credits = parseCredits(draft.credits);
  if (credits === null) return 'Enter a credit value greater than zero.';
  const now = new Date().toISOString();
  const module: Module = {
    id: createId(),
    year,
    semester,
    name: draft.name.trim(),
    code: draft.code.trim(),
    credits,
    grade: draft.grade,
    lectures: [],
    updatedAt: now,
  };
  withActivity(
    snapshot.record,
    {
      summary: `Added ${module.name} to Year ${year} Semester ${semester}`,
      year,
      semester,
      moduleId: module.id,
    },
    [...snapshot.record.modules, module],
  );
  return null;
}

export function updateModule(id: string, draft: ModuleDraft) {
  const loadingError = requireReady();
  if (loadingError) return loadingError;
  const current = snapshot.record.modules.find((module) => module.id === id);
  if (!current) return 'That module is no longer available.';
  const error = moduleDraftError(draft, snapshot.record.modules, current.year, current.semester, id);
  if (error) return error;
  const credits = parseCredits(draft.credits);
  if (credits === null) return 'Enter a credit value greater than zero.';
  const name = draft.name.trim();
  const code = draft.code.trim();
  if (current.name === name && current.code === code && current.credits === credits && current.grade === draft.grade) {
    return null;
  }
  const next: Module = {
    ...current,
    name,
    code,
    credits,
    grade: draft.grade,
    updatedAt: new Date().toISOString(),
  };
  withActivity(
    snapshot.record,
    {
      summary: `Updated ${next.name}`,
      year: next.year,
      semester: next.semester,
      moduleId: next.id,
    },
    snapshot.record.modules.map((module) => (module.id === id ? next : module)),
  );
  return null;
}

export function deleteModule(id: string) {
  const current = snapshot.record.modules.find((module) => module.id === id);
  if (!snapshot.ready || !current) return;
  const existingRemoved = snapshot.record.removedModuleIds ?? [];
  const removedModuleIds = existingRemoved.includes(id) ? existingRemoved : [...existingRemoved, id];
  withActivity(
    snapshot.record,
    {
      summary: `Removed ${current.name} from Year ${current.year} Semester ${current.semester}`,
      year: current.year,
      semester: current.semester,
      moduleId: null,
    },
    snapshot.record.modules.filter((module) => module.id !== id),
    removedModuleIds,
  );
}

export function addLecture(moduleId: string, title: string) {
  const loadingError = requireReady();
  if (loadingError) return loadingError;
  const name = title.trim();
  if (!name) return 'Enter a lecture title.';
  const current = snapshot.record.modules.find((module) => module.id === moduleId);
  if (!current) return 'That module is no longer available.';
  const now = new Date().toISOString();
  const lecture = { id: createId(), title: name, status: 'not_read' as const, updatedAt: now };
  const next: Module = {
    ...current,
    lectures: [...current.lectures, lecture],
    updatedAt: now,
  };
  const restoredKey = lectureRemovalKey(moduleId, name);
  withActivity(
    snapshot.record,
    {
      summary: `Added ${lecture.title} to ${current.name}`,
      year: current.year,
      semester: current.semester,
      moduleId: current.id,
    },
    snapshot.record.modules.map((module) => (module.id === moduleId ? next : module)),
    snapshot.record.removedModuleIds ?? [],
    (snapshot.record.removedLectureKeys ?? []).filter((key) => key !== restoredKey),
  );
  return null;
}

export function updateLecture(moduleId: string, lectureId: string, title: string) {
  const loadingError = requireReady();
  if (loadingError) return loadingError;
  const name = title.trim();
  if (!name) return 'Enter a lecture title.';
  const current = snapshot.record.modules.find((module) => module.id === moduleId);
  const lecture = current?.lectures.find((item) => item.id === lectureId);
  if (!current || !lecture) return 'That lecture is no longer available.';
  const now = new Date().toISOString();
  const next: Module = {
    ...current,
    updatedAt: now,
    lectures: current.lectures.map((item) => (item.id === lectureId ? { ...item, title: name, updatedAt: now } : item)),
  };
  const previousKey = lectureRemovalKey(moduleId, lecture.title);
  const nextKey = lectureRemovalKey(moduleId, name);
  const removedLectureKeys = [
    ...(snapshot.record.removedLectureKeys ?? []).filter((key) => key !== nextKey),
    ...(previousKey === nextKey ? [] : [previousKey]),
  ];
  withActivity(
    snapshot.record,
    {
      summary: `Updated ${name} in ${current.name}`,
      year: current.year,
      semester: current.semester,
      moduleId: current.id,
    },
    snapshot.record.modules.map((module) => (module.id === moduleId ? next : module)),
    snapshot.record.removedModuleIds ?? [],
    removedLectureKeys,
  );
  return null;
}

export function setLectureStatus(moduleId: string, lectureId: string, status: ReadingStatus) {
  if (!snapshot.ready) return;
  const current = snapshot.record.modules.find((module) => module.id === moduleId);
  const lecture = current?.lectures.find((item) => item.id === lectureId);
  if (!current || !lecture || lecture.status === status) return;
  const now = new Date().toISOString();
  const next: Module = {
    ...current,
    updatedAt: now,
    lectures: current.lectures.map((item) => (item.id === lectureId ? { ...item, status, updatedAt: now } : item)),
  };
  withActivity(
    snapshot.record,
    {
      summary: `Marked ${lecture.title} as ${status === 'complete' ? 'Complete' : status === 'read' ? 'Read' : status === 'needs_revision' ? 'Need Revision' : 'Not Read'}`,
      year: current.year,
      semester: current.semester,
      moduleId: current.id,
    },
    snapshot.record.modules.map((module) => (module.id === moduleId ? next : module)),
  );
}

export function deleteLecture(moduleId: string, lectureId: string) {
  if (!snapshot.ready) return;
  const current = snapshot.record.modules.find((module) => module.id === moduleId);
  const lecture = current?.lectures.find((item) => item.id === lectureId);
  if (!current || !lecture) return;
  const now = new Date().toISOString();
  const next: Module = {
    ...current,
    updatedAt: now,
    lectures: current.lectures.filter((item) => item.id !== lectureId),
  };
  const removedKey = lectureRemovalKey(moduleId, lecture.title);
  const existingRemoved = snapshot.record.removedLectureKeys ?? [];
  withActivity(
    snapshot.record,
    {
      summary: `Removed ${lecture.title} from ${current.name}`,
      year: current.year,
      semester: current.semester,
      moduleId: current.id,
    },
    snapshot.record.modules.map((module) => (module.id === moduleId ? next : module)),
    snapshot.record.removedModuleIds ?? [],
    existingRemoved.includes(removedKey) ? existingRemoved : [...existingRemoved, removedKey],
  );
}

export function suggestedLectureTitle(moduleId: string) {
  const current = snapshot.record.modules.find((module) => module.id === moduleId);
  return nextLectureTitle(current?.lectures ?? []);
}

export function moduleDraftFrom(module: Module): ModuleDraft {
  return {
    name: module.name,
    code: module.code,
    credits: String(module.credits),
    grade: module.grade,
  };
}

export function emptyModuleDraft(): ModuleDraft {
  return { name: '', code: '', credits: '', grade: null };
}

export type { GradeLetter };
