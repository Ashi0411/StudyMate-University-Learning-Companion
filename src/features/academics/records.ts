import {
  gradeScale,
  isSemesterNumber,
  isYearNumber,
  readingStatuses,
  type AcademicActivity,
  type AcademicRecord,
  type GradeLetter,
  type Lecture,
  type Module,
  type ModuleDraft,
  type ReadingStatus,
  type SemesterNumber,
  type YearNumber,
} from './types';

export function gradePoint(grade: GradeLetter) {
  const match = gradeScale.find((item) => item.grade === grade);
  return match ? match.point : null;
}

export function formatGradePoint(grade: GradeLetter | null) {
  if (!grade) return '—';
  const point = gradePoint(grade);
  return point === null ? '—' : point.toFixed(2);
}

export function formatGpa(value: number | null) {
  return value === null ? '—' : value.toFixed(2);
}

export function formatCredits(credits: number) {
  return String(Number(credits.toFixed(2)));
}

export function formatPercent(ratio: number | null) {
  if (ratio === null) return '—';
  return `${Math.round(ratio * 100)}%`;
}

export function readingLabel(status: ReadingStatus) {
  const match = readingStatuses.find((item) => item.status === status);
  return match ? `${match.mark} ${match.label}` : status;
}

export function statusProgress(status: ReadingStatus) {
  if (status === 'complete') return 1;
  if (status === 'needs_revision') return 0.5;
  if (status === 'read') return 0.25;
  return 0;
}

export function lectureStats(lectures: Lecture[]) {
  const read = lectures.filter((lecture) => lecture.status === 'read').length;
  const unread = lectures.filter((lecture) => lecture.status === 'not_read').length;
  const revision = lectures.filter((lecture) => lecture.status === 'needs_revision').length;
  const complete = lectures.filter((lecture) => lecture.status === 'complete').length;
  const total = lectures.length;
  const progress = lectures.reduce((sum, lecture) => sum + statusProgress(lecture.status), 0);
  return {
    total,
    read,
    unread,
    revision,
    complete,
    ratio: total === 0 ? null : progress / total,
  };
}

export function modulesInSemester(modules: Module[], year: YearNumber, semester: SemesterNumber) {
  return modules
    .filter((module) => module.year === year && module.semester === semester)
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name) || a.code.localeCompare(b.code));
}

export function weightedGpa(modules: Module[]) {
  const graded = modules.filter((module) => module.grade !== null);
  if (graded.length === 0) return null;
  const credits = graded.reduce((sum, module) => sum + module.credits, 0);
  const weighted = graded.reduce((sum, module) => sum + module.credits * (gradePoint(module.grade as GradeLetter) ?? 0), 0);
  if (credits <= 0) return null;
  return weighted / credits;
}

export function academicSummary(modules: Module[]) {
  const graded = modules.filter((module) => module.grade !== null);
  return {
    moduleCount: modules.length,
    gradedCount: graded.length,
    completedCredits: graded.reduce((sum, module) => sum + module.credits, 0),
    cgpa: weightedGpa(modules),
    lectures: lectureStats(modules.flatMap((module) => module.lectures)),
  };
}

export function parseCredits(value: string) {
  const trimmed = value.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const credits = Number(trimmed);
  if (!Number.isFinite(credits) || credits <= 0) return null;
  return credits;
}

function sameText(left: string, right: string) {
  return left.trim().toLowerCase() === right.trim().toLowerCase();
}

export function moduleDraftError(
  draft: ModuleDraft,
  modules: Module[],
  year: YearNumber,
  semester: SemesterNumber,
  ignoreId?: string,
) {
  const name = draft.name.trim();
  if (!name) return 'Enter a module name.';
  const credits = parseCredits(draft.credits);
  if (credits === null) return 'Enter a credit value greater than zero.';
  if (draft.grade && gradePoint(draft.grade) === null) return 'Choose a grade from the scale.';

  const peers = modules.filter(
    (module) => module.year === year && module.semester === semester && module.id !== ignoreId,
  );
  if (peers.some((module) => sameText(module.name, name))) {
    return 'A module with this name is already in this semester.';
  }
  const code = draft.code.trim();
  if (code && peers.some((module) => module.code.trim() && sameText(module.code, code))) {
    return 'A module with this code is already in this semester.';
  }
  return null;
}

export function nextLectureTitle(lectures: Lecture[]) {
  const numbers = lectures.map((lecture) => {
    const match = /^Lecture\s+(\d+)$/i.exec(lecture.title.trim());
    return match ? Number(match[1]) : 0;
  });
  const next = Math.max(0, ...numbers) + 1;
  return `Lecture ${String(next).padStart(2, '0')}`;
}

export function parseRouteNumber(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !/^\d+$/.test(raw)) return null;
  return Number(raw);
}

export function parseYearParam(value: string | string[] | undefined): YearNumber | null {
  const year = parseRouteNumber(value);
  return year !== null && isYearNumber(year) ? year : null;
}

export function parseSemesterParam(value: string | string[] | undefined): SemesterNumber | null {
  const semester = parseRouteNumber(value);
  return semester !== null && isSemesterNumber(semester) ? semester : null;
}

function isReadingStatus(value: unknown): value is ReadingStatus {
  return value === 'not_read' || readingStatuses.some((item) => item.status === value);
}

function isGrade(value: unknown): value is GradeLetter {
  return gradeScale.some((item) => item.grade === value);
}

function isLecture(value: unknown): value is Lecture {
  if (!value || typeof value !== 'object') return false;
  const lecture = value as Lecture;
  return (
    typeof lecture.id === 'string' &&
    lecture.id.length > 0 &&
    typeof lecture.title === 'string' &&
    lecture.title.trim().length > 0 &&
    isReadingStatus(lecture.status) &&
    typeof lecture.updatedAt === 'string'
  );
}

function isModule(value: unknown): value is Module {
  if (!value || typeof value !== 'object') return false;
  const module = value as Module;
  return (
    typeof module.id === 'string' &&
    module.id.length > 0 &&
    isYearNumber(module.year) &&
    isSemesterNumber(module.semester) &&
    typeof module.name === 'string' &&
    module.name.trim().length > 0 &&
    typeof module.code === 'string' &&
    typeof module.credits === 'number' &&
    Number.isFinite(module.credits) &&
    module.credits > 0 &&
    (module.grade === null || isGrade(module.grade)) &&
    Array.isArray(module.lectures) &&
    module.lectures.every(isLecture) &&
    typeof module.updatedAt === 'string'
  );
}

function isActivity(value: unknown): value is AcademicActivity {
  if (!value || typeof value !== 'object') return false;
  const activity = value as AcademicActivity;
  return (
    typeof activity.id === 'string' &&
    typeof activity.at === 'string' &&
    typeof activity.summary === 'string' &&
    activity.summary.trim().length > 0 &&
    isYearNumber(activity.year) &&
    isSemesterNumber(activity.semester) &&
    (activity.moduleId === null || typeof activity.moduleId === 'string')
  );
}

function removedModuleIdsFrom(value: unknown) {
  if (!value || typeof value !== 'object') return [];
  const ids = (value as { removedModuleIds?: unknown }).removedModuleIds;
  if (!Array.isArray(ids)) return [];
  return [...new Set(ids.filter((id): id is string => typeof id === 'string' && id.length > 0))];
}

function removedLectureKeysFrom(value: unknown) {
  if (!value || typeof value !== 'object') return [];
  const keys = (value as { removedLectureKeys?: unknown }).removedLectureKeys;
  if (!Array.isArray(keys)) return [];
  return [...new Set(keys.filter((key): key is string => typeof key === 'string' && key.length > 0))].slice(0, 300);
}

export function lectureRemovalKey(moduleId: string, title: string) {
  return `${moduleId}:${title.trim().toLowerCase()}`;
}

function withoutRemovedLectures(modules: Module[], removed: Set<string>) {
  return modules.map((module) => ({
    ...module,
    lectures: module.lectures.filter((lecture) => !removed.has(lectureRemovalKey(module.id, lecture.title))),
  }));
}

export function emptyAcademicRecord(): AcademicRecord {
  return { modules: [], activities: [], removedModuleIds: [], removedLectureKeys: [] };
}

export function parseAcademicRecord(value: unknown): AcademicRecord {
  if (!value || typeof value !== 'object') return emptyAcademicRecord();
  const record = value as AcademicRecord;
  const removedModuleIds = removedModuleIdsFrom(value);
  const removedLectureKeys = removedLectureKeysFrom(value);
  const removedModules = new Set(removedModuleIds);
  const removedLectures = new Set(removedLectureKeys);
  const modules = withoutRemovedLectures(
    (Array.isArray(record.modules) ? record.modules.filter(isModule) : []).filter((module) => !removedModules.has(module.id)),
    removedLectures,
  );
  const activities = Array.isArray(record.activities) ? record.activities.filter(isActivity).slice(0, 20) : [];
  return { modules, activities, removedModuleIds, removedLectureKeys };
}
