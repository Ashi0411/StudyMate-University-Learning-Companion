export type StudySession = {
  id: string;
  subject: string;
  startsAt: string;
  durationMinutes: number;
  completed: boolean;
};

export type ExamItem = {
  id: string;
  subject: string;
  date: string;
};

export type AcademicRecord = {
  cgpa: number | null;
  semesterGpa: number | null;
};

export const studentName: string | null = null;

export const academicRecord: AcademicRecord = {
  cgpa: null,
  semesterGpa: null,
};

export const studySessions: StudySession[] = [];

export const exams: ExamItem[] = [];

export function greetingFor(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatToday(date: Date) {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function isSameDay(iso: string, day: Date) {
  const value = new Date(iso);
  return (
    value.getFullYear() === day.getFullYear() &&
    value.getMonth() === day.getMonth() &&
    value.getDate() === day.getDate()
  );
}

export function formatSessionTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function daysUntil(iso: string, today: Date) {
  const exam = new Date(iso);
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startExam = new Date(exam.getFullYear(), exam.getMonth(), exam.getDate());
  return Math.round((startExam.getTime() - startToday.getTime()) / 86_400_000);
}

export function upcomingExams(items: ExamItem[], today: Date) {
  return items
    .map((exam) => ({ ...exam, daysRemaining: daysUntil(exam.date, today) }))
    .filter((exam) => exam.daysRemaining >= 0)
    .sort((a, b) => a.daysRemaining - b.daysRemaining || a.subject.localeCompare(b.subject));
}

export function remainingDayLabel(days: number) {
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}

export function sessionProgress(sessions: StudySession[]) {
  const completed = sessions.filter((session) => session.completed).length;
  const pending = sessions.length - completed;
  return {
    completed,
    pending,
    total: sessions.length,
    ratio: sessions.length === 0 ? null : completed / sessions.length,
  };
}
