export const academicYears = [1, 2, 3, 4] as const;
export const academicSemesters = [1, 2] as const;

export type YearNumber = (typeof academicYears)[number];
export type SemesterNumber = (typeof academicSemesters)[number];

export const gradeScale = [
  { grade: 'A+', point: 4 },
  { grade: 'A', point: 4 },
  { grade: 'A-', point: 3.7 },
  { grade: 'B+', point: 3.3 },
  { grade: 'B', point: 3 },
  { grade: 'B-', point: 2.7 },
] as const;

export type GradeLetter = (typeof gradeScale)[number]['grade'];

export const readingStatuses = [
  { status: 'read', label: 'Read', mark: '📖' },
  { status: 'needs_revision', label: 'Need Revision', mark: '🔁' },
  { status: 'complete', label: 'Complete', mark: '✅' },
] as const;

export type ReadingStatus = 'not_read' | (typeof readingStatuses)[number]['status'];

export type Lecture = {
  id: string;
  title: string;
  status: ReadingStatus;
  updatedAt: string;
};

export type Module = {
  id: string;
  year: YearNumber;
  semester: SemesterNumber;
  name: string;
  code: string;
  credits: number;
  grade: GradeLetter | null;
  lectures: Lecture[];
  updatedAt: string;
};

export type AcademicActivity = {
  id: string;
  at: string;
  summary: string;
  year: YearNumber;
  semester: SemesterNumber;
  moduleId: string | null;
};

export type AcademicRecord = {
  modules: Module[];
  activities: AcademicActivity[];
  removedModuleIds: string[];
  removedLectureKeys: string[];
};

export type ModuleDraft = {
  name: string;
  code: string;
  credits: string;
  grade: GradeLetter | null;
};

export function isYearNumber(value: number): value is YearNumber {
  return academicYears.some((year) => year === value);
}

export function isSemesterNumber(value: number): value is SemesterNumber {
  return academicSemesters.some((semester) => semester === value);
}

export function semesterLabel(year: YearNumber, semester: SemesterNumber) {
  return `Year ${year} · Semester ${semester}`;
}
