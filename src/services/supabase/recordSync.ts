import { lectureRemovalKey, parseAcademicRecord } from '@/features/academics/records';
import type { AcademicRecord, Lecture, Module } from '@/features/academics/types';

import { supabase } from './client';

const metaKey = 'academic_record';

export type CloudRecord =
  | { state: 'signed-out' }
  | { state: 'empty' }
  | { state: 'ready'; record: AcademicRecord }
  | { state: 'error' };

function lectureKey(lecture: Lecture) {
  return lecture.title.trim().toLowerCase();
}

function mergeLectures(moduleId: string, local: Lecture[], remote: Lecture[], removed: Set<string>) {
  const merged = new Map<string, Lecture>();
  for (const lecture of [...local, ...remote]) {
    if (removed.has(lectureRemovalKey(moduleId, lecture.title))) continue;
    const key = lectureKey(lecture);
    const current = merged.get(key);
    if (!current || lecture.updatedAt > current.updatedAt) merged.set(key, lecture);
  }
  return [...merged.values()];
}

function combineModule(local: Module, remote: Module, removed: Set<string>): Module {
  const newer = local.updatedAt >= remote.updatedAt ? local : remote;
  return { ...newer, lectures: mergeLectures(local.id, local.lectures, remote.lectures, removed) };
}

function removedIds(record: AcademicRecord) {
  return record.removedModuleIds ?? [];
}

function removedLectureKeys(record: AcademicRecord) {
  return record.removedLectureKeys ?? [];
}

export function mergeAcademicRecords(local: AcademicRecord, remote: AcademicRecord): AcademicRecord {
  const removed = new Set([...removedIds(local), ...removedIds(remote)]);
  const removedLectures = new Set([...removedLectureKeys(local), ...removedLectureKeys(remote)]);
  const remoteById = new Map(remote.modules.map((module) => [module.id, module]));
  const seen = new Set<string>();
  const modules: Module[] = [];
  for (const module of local.modules) {
    if (removed.has(module.id)) continue;
    seen.add(module.id);
    const other = remoteById.get(module.id);
    const combined = other ? combineModule(module, other, removedLectures) : module;
    modules.push({
      ...combined,
      lectures: combined.lectures.filter((lecture) => !removedLectures.has(lectureRemovalKey(module.id, lecture.title))),
    });
  }
  for (const module of remote.modules) {
    if (seen.has(module.id) || removed.has(module.id)) continue;
    modules.push({
      ...module,
      lectures: module.lectures.filter((lecture) => !removedLectures.has(lectureRemovalKey(module.id, lecture.title))),
    });
  }
  const activities = [...local.activities];
  const activityIds = new Set(activities.map((activity) => activity.id));
  for (const activity of remote.activities) {
    if (activityIds.has(activity.id)) continue;
    activityIds.add(activity.id);
    activities.push(activity);
  }
  activities.sort((left, right) => (left.at < right.at ? 1 : left.at > right.at ? -1 : 0));
  return {
    modules,
    activities: activities.slice(0, 20),
    removedModuleIds: [...removed],
    removedLectureKeys: [...removedLectures].slice(0, 300),
  };
}

export function sameAcademicRecord(left: AcademicRecord, right: AcademicRecord) {
  return JSON.stringify(left) === JSON.stringify(right);
}

export async function pullAcademicRecord(): Promise<CloudRecord> {
  if (!supabase) return { state: 'signed-out' };
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return error ? { state: 'error' } : { state: 'signed-out' };
  const raw = data.user.user_metadata?.[metaKey];
  if (!raw || typeof raw !== 'object') return { state: 'empty' };
  const record = parseAcademicRecord(raw);
  if (record.modules.length === 0 && record.activities.length === 0) return { state: 'empty' };
  return { state: 'ready', record };
}

export async function pushAcademicRecord(record: AcademicRecord) {
  if (!supabase) return false;
  const { data } = await supabase.auth.getSession();
  if (!data.session) return false;
  const { error } = await supabase.auth.updateUser({ data: { [metaKey]: record } });
  return !error;
}
