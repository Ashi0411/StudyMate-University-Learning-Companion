import { useEffect, useSyncExternalStore } from 'react';

import { readStoredTasks, writeStoredTasks } from '@/services/storage/studyTasks';

import { normalizeTaskInput, validateTaskInput } from './schedule';
import type { StudyTask, TaskInput } from './types';

type StudyTaskSnapshot = {
  tasks: StudyTask[];
  ready: boolean;
  error: string | null;
};

const emptyTasks: StudyTask[] = [];
const serverSnapshot: StudyTaskSnapshot = { tasks: emptyTasks, ready: false, error: null };
let snapshot: StudyTaskSnapshot = serverSnapshot;
const listeners = new Set<() => void>();
let loading: Promise<void> | null = null;

function emit(next: StudyTaskSnapshot) {
  snapshot = next;
  for (const listener of listeners) listener();
}

function remember(tasks: StudyTask[]) {
  emit({ tasks, ready: true, error: null });
  void writeStoredTasks(tasks).catch(() => {
    if (snapshot.tasks !== tasks) return;
    emit({
      tasks,
      ready: true,
      error: 'Tasks are updated here, but they could not be saved on this device.',
    });
  });
}

export function subscribeStudyTasks(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getStudyTaskSnapshot() {
  return snapshot;
}

export function getStudyTaskServerSnapshot() {
  return serverSnapshot;
}

export function loadStudyTasks() {
  if (!loading) {
    loading = readStoredTasks()
      .then((tasks) => {
        if (snapshot.ready) return;
        emit({ tasks, ready: true, error: null });
      })
      .catch(() => {
        emit({
          tasks: emptyTasks,
          ready: true,
          error: 'Saved study tasks could not be read.',
        });
      });
  }
  return loading;
}

export function useStudyTasks() {
  const current = useSyncExternalStore(subscribeStudyTasks, getStudyTaskSnapshot, getStudyTaskServerSnapshot);

  useEffect(() => {
    void loadStudyTasks();
  }, []);

  return current;
}

export function addStudyTask(input: TaskInput) {
  const error = validateTaskInput(input);
  const normalized = normalizeTaskInput(input);
  if (error || !normalized) return error ?? 'Check the task details.';
  const task: StudyTask = {
    ...normalized,
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    completed: false,
  };
  remember([...snapshot.tasks, task]);
  return null;
}

export function updateStudyTask(id: string, input: TaskInput) {
  const error = validateTaskInput(input);
  const normalized = normalizeTaskInput(input);
  if (error || !normalized) return error ?? 'Check the task details.';
  const existing = snapshot.tasks.some((task) => task.id === id);
  if (!existing) return 'That task is no longer available.';
  remember(snapshot.tasks.map((task) => (task.id === id ? { ...task, ...normalized } : task)));
  return null;
}

export function deleteStudyTask(id: string) {
  remember(snapshot.tasks.filter((task) => task.id !== id));
}

export function setStudyTaskCompleted(id: string, completed: boolean) {
  remember(snapshot.tasks.map((task) => (task.id === id ? { ...task, completed } : task)));
}
