import type { AcademicRecord, GradeLetter, Module, SemesterNumber, YearNumber } from './types';

const recordedAt = '2026-10-28T00:00:00.000Z';

function result(
  id: string,
  year: YearNumber,
  semester: SemesterNumber,
  name: string,
  code: string,
  grade: GradeLetter,
  credits: number,
): Module {
  return {
    id,
    year,
    semester,
    name,
    code,
    credits,
    grade,
    lectures: [],
    updatedAt: recordedAt,
  };
}

// Names follow the supplied record. Short codes are the abbreviations from that record.
const modules: Module[] = [
  result('y1s1-intro', 1, 1, 'Introduction', 'Intro', 'A-', 3),
  result('y1s1-pf', 1, 1, 'Programming Fundamentals', 'PF', 'A-', 3),
  result('y1s1-maths', 1, 1, 'Mathematics', 'Maths', 'A-', 3),
  result('y1s1-dbms', 1, 1, 'Database Management Systems', 'DBMS', 'A-', 3),
  result('y1s1-english', 1, 1, 'English', '', 'A', 1),
  result('y1s1-pd', 1, 1, 'Professional Development', 'PD', 'A', 2),
  result('y1s1-sustainability', 1, 1, 'Sustainability', '', 'A', 3),

  result('y1s2-dcn', 1, 2, 'Data Communication and Networking', 'DCN', 'A', 3),
  result('y1s2-web', 1, 2, 'Web Development', 'Web', 'B+', 3),
  result('y1s2-java', 1, 2, 'Java Programming', 'Java', 'B-', 3),
  result('y1s2-algo', 1, 2, 'Algorithms', 'Algo', 'B+', 3),
  result('y1s2-ca', 1, 2, 'Computer Architecture', 'CA', 'A', 3),

  result('y2s1-dea', 2, 1, 'Data Engineering and Analytics', 'DEA', 'B', 3),
  result('y2s1-sad', 2, 1, 'Systems Analysis and Design', 'SAD', 'A-', 3),
  result('y2s1-stat', 2, 1, 'Statistics', 'Stat', 'B+', 3),
  result('y2s1-os', 2, 1, 'Operating Systems', 'OS', 'B-', 3),
  result('y2s1-cn', 2, 1, 'Computer Networks', 'CN', 'A', 3),

  result('y2s2-hci', 2, 2, 'Human Computer Interaction', 'HCI', 'A+', 3),
  result('y2s2-sa', 2, 2, 'Software Architecture', 'SA', 'A-', 3),
  result('y2s2-se', 2, 2, 'Software Engineering', 'SE', 'A', 3),
  result('y2s2-algo2', 2, 2, 'Algorithms 2', 'Algo2', 'A', 3),
  result('y2s2-sf', 2, 2, 'Software Fundamentals', 'SF', 'B+', 3),
];

export function initialAcademicRecord(): AcademicRecord {
  return { modules, activities: [], removedModuleIds: [], removedLectureKeys: [] };
}
