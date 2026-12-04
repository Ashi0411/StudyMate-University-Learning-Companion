import { Platform } from 'react-native';

import { normalizeDate, normalizeTime } from '@/features/planner/schedule';
import { priorities, type Priority, type StudyTask } from '@/features/planner/types';

const storageKey = 'studymate-study-tasks';

function isPriority(value: unknown): value is Priority {
  return priorities.some((priority) => priority === value);
}

function isStudyTask(value: unknown): value is StudyTask {
  if (!value || typeof value !== 'object') return false;
  const task = value as StudyTask;
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.subject === 'string' &&
    typeof task.description === 'string' &&
    normalizeDate(task.date) === task.date &&
    normalizeTime(task.startTime) === task.startTime &&
    normalizeTime(task.endTime) === task.endTime &&
    isPriority(task.priority) &&
    typeof task.completed === 'boolean'
  );
}

function parseTasks(raw: string | null) {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isStudyTask);
  } catch {
    return [];
  }
}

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

export async function readStoredTasks() {
  if (Platform.OS === 'web') {
    return parseTasks(webStorage()?.getItem(storageKey) ?? null);
  }
  return parseTasks(await readNative());
}

export async function writeStoredTasks(tasks: StudyTask[]) {
  const value = JSON.stringify(tasks);
  if (Platform.OS === 'web') {
    const storage = webStorage();
    if (!storage) throw new Error('This browser cannot store study tasks.');
    storage.setItem(storageKey, value);
    return;
  }
  await writeNative(value);
}
