import type { Priority, StudyTask, TaskInput } from './types';

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number) {
  const next = startOfDay(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function startOfWeek(date: Date) {
  const day = startOfDay(date);
  const weekday = day.getDay();
  const offset = weekday === 0 ? -6 : 1 - weekday;
  return addDays(day, offset);
}

export function formatDay(date: Date) {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDay(date: Date) {
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function normalizeDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return toDateKey(date);
}

export function normalizeTime(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function timeToMinutes(value: string) {
  const normalized = normalizeTime(value);
  if (!normalized) return null;
  const [hours, minutes] = normalized.split(':').map(Number);
  return hours * 60 + minutes;
}

export function validateTaskInput(input: TaskInput) {
  if (!input.title.trim()) return 'Enter a task title.';
  if (!input.subject.trim()) return 'Enter a subject or module.';
  if (!normalizeDate(input.date)) return 'Enter a study date as YYYY-MM-DD.';
  const start = timeToMinutes(input.startTime);
  const end = timeToMinutes(input.endTime);
  if (start === null || end === null) return 'Enter start and end times as HH:mm.';
  if (end <= start) return 'End time must be after the start time.';
  return null;
}

export function normalizeTaskInput(input: TaskInput): TaskInput | null {
  const date = normalizeDate(input.date);
  const startTime = normalizeTime(input.startTime);
  const endTime = normalizeTime(input.endTime);
  if (!date || !startTime || !endTime || validateTaskInput(input)) return null;
  return {
    title: input.title.trim(),
    subject: input.subject.trim(),
    description: input.description.trim(),
    date,
    startTime,
    endTime,
    priority: input.priority,
  };
}

function bySchedule(a: StudyTask, b: StudyTask) {
  return a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime) || a.title.localeCompare(b.title);
}

export function tasksOnDate(tasks: StudyTask[], date: Date) {
  const key = toDateKey(date);
  return tasks.filter((task) => task.date === key).sort(bySchedule);
}

export function weekDates(date: Date) {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function tasksInWeek(tasks: StudyTask[], date: Date) {
  const days = weekDates(date);
  const start = toDateKey(days[0]);
  const end = toDateKey(days[6]);
  return tasks.filter((task) => task.date >= start && task.date <= end).sort(bySchedule);
}

export function upcomingTasks(tasks: StudyTask[], today: Date) {
  const key = toDateKey(today);
  return tasks.filter((task) => !task.completed && task.date > key).sort(bySchedule);
}

export function taskProgress(tasks: StudyTask[]) {
  const completed = tasks.filter((task) => task.completed).length;
  const pending = tasks.length - completed;
  return {
    completed,
    pending,
    total: tasks.length,
    ratio: tasks.length === 0 ? null : completed / tasks.length,
  };
}

export function overlappingTasks(tasks: StudyTask[], input: TaskInput, ignoreId?: string) {
  const start = timeToMinutes(input.startTime);
  const end = timeToMinutes(input.endTime);
  const date = normalizeDate(input.date);
  if (start === null || end === null || !date || end <= start) return [];
  return tasks.filter((task) => {
    if (task.id === ignoreId || task.date !== date) return false;
    const otherStart = timeToMinutes(task.startTime);
    const otherEnd = timeToMinutes(task.endTime);
    if (otherStart === null || otherEnd === null) return false;
    return start < otherEnd && otherStart < end;
  });
}

export function priorityLabel(priority: Priority) {
  if (priority === 'high') return 'High';
  if (priority === 'medium') return 'Medium';
  return 'Low';
}
