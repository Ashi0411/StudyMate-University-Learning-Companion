import {
  academicSummary,
  formatCredits,
  formatGpa,
  formatGradePoint,
  gradePoint,
  lectureStats,
  modulesInSemester,
  weightedGpa,
} from '@/features/academics/records';
import {
  gradeScale,
  isSemesterNumber,
  isYearNumber,
  semesterLabel,
  type GradeLetter,
  type Module,
  type SemesterNumber,
  type YearNumber,
} from '@/features/academics/types';

const FIRST_CLASS_GPA = 3.7;
const SECOND_UPPER_GPA = 3.3;
const SECOND_LOWER_GPA = 3;

function round2(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function qualityPoints(modules: Module[]) {
  const total = modules.reduce((sum, module) => {
    if (!module.grade) return sum;
    return sum + module.credits * (gradePoint(module.grade) ?? 0);
  }, 0);
  return round2(total);
}

function standing(gpa: number) {
  if (gpa >= FIRST_CLASS_GPA) return 'First Class';
  if (gpa >= SECOND_UPPER_GPA) return 'Second Class Upper';
  if (gpa >= SECOND_LOWER_GPA) return 'Second Class Lower';
  return 'below Second Class Lower';
}

function creditsNeededAt(point: number, credits: number, quality: number) {
  if (credits > 0 && quality / credits >= FIRST_CLASS_GPA - 1e-9) return 0;
  const gain = point - FIRST_CLASS_GPA;
  if (gain <= 1e-9) return null;
  const raw = (FIRST_CLASS_GPA * credits - quality) / gain;
  return Math.ceil(raw * 100 - 1e-6) / 100;
}

function project(credits: number, quality: number, addCredits: number, point: number) {
  return (quality + addCredits * point) / (credits + addCredits);
}

function cheer(gpa: number | null) {
  if (gpa !== null && gpa >= FIRST_CLASS_GPA) {
    return 'You have already earned something impressive. Keep that same effort going. You can hold this.';
  }
  if (gpa !== null && gpa >= SECOND_UPPER_GPA) {
    return 'You are already in a strong place. First class is still within reach. Take the next module one A at a time. You can do this.';
  }
  if (gpa !== null) {
    return 'The next modules can still lift this. A stronger grade moves your CGPA up. Keep going. You can do this.';
  }
  return 'Starting is enough. We can build this one strong module at a time. You can do this.';
}

function gradeCheer(grade: GradeLetter | null) {
  if (!grade) return 'This one is still open. Aim high. You can do it.';
  const point = gradePoint(grade) ?? 0;
  if (point >= 4) return 'This is an excellent result. Carry that standard forward.';
  if (point >= 3.7) return 'This is a very strong grade, right on the first-class line.';
  if (point >= 3) return 'This is a solid result. The next one can go higher.';
  return 'This module is complete. The next one is a fresh chance to climb.';
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function findModules(modules: Module[], text: string) {
  const norm = normalize(text);
  const tokens = new Set(norm.split(' ').filter(Boolean));
  const scored = modules
    .map((module) => {
      const code = normalize(module.code);
      if (code && tokens.has(code)) return { module, score: 100 };
      const name = normalize(module.name);
      if (name && norm.includes(name)) return { module, score: 80 };
      const words = name.split(' ').filter((word) => word.length > 2);
      const hits = words.filter((word) => tokens.has(word)).length;
      const score = words.length === 0 || hits === 0 ? 0 : (hits / words.length) * 50;
      return { module, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
  if (scored.length === 0) return [];
  const top = scored[0].score;
  return scored.filter((item) => item.score === top).map((item) => item.module);
}

function mentionedGrade(text: string): GradeLetter | null {
  const signed = text.match(/\b(A\+|A-|B\+|B-)\b/i);
  if (signed) {
    const raw = signed[1].toUpperCase();
    const match = gradeScale.find((item) => item.grade.toUpperCase() === raw);
    return match ? match.grade : null;
  }
  const plain = text.match(/(?:grade|get|got|marks?)\s*(A|B)\b/i);
  if (!plain) return null;
  const match = gradeScale.find((item) => item.grade === plain[1].toUpperCase());
  return match ? match.grade : null;
}

function mentionedCredits(text: string) {
  const match = text.match(/(\d+(?:\.\d{1,2})?)\s*credits?/i);
  if (!match) return null;
  const value = Number(match[1]);
  if (!Number.isFinite(value) || value <= 0 || value > 40) return null;
  return value;
}

function asksFirstClass(text: string) {
  return /first\s*class|1st\s*class|firstclass/i.test(text);
}

function findSemester(text: string): { year: YearNumber; semester: SemesterNumber } | null {
  const yearFirst = [/year\s*([1-4])\D{0,16}sem(?:ester)?\s*([12])/i, /\by\s*([1-4])\s*s\s*([12])\b/i];
  for (const pattern of yearFirst) {
    const match = text.match(pattern);
    if (!match) continue;
    const year = Number(match[1]);
    const semester = Number(match[2]);
    if (isYearNumber(year) && isSemesterNumber(semester)) return { year, semester };
  }
  const semesterFirst = text.match(/sem(?:ester)?\s*([12])\D{0,16}year\s*([1-4])/i);
  if (!semesterFirst) return null;
  const semester = Number(semesterFirst[1]);
  const year = Number(semesterFirst[2]);
  if (isYearNumber(year) && isSemesterNumber(semester)) return { year, semester };
  return null;
}

function moduleTitle(module: Module) {
  return module.code ? `${module.name} (${module.code})` : module.name;
}

function firstClassPlan(credits: number, quality: number) {
  const gpa = credits === 0 ? null : quality / credits;
  if (gpa === null) {
    return 'There are no graded modules yet. Add your first grade and we will build a plan from there.';
  }
  const needed = creditsNeededAt(4, credits, quality);
  const oneModule = project(credits, quality, 3, 4);
  const lines = [
    `Your CGPA is ${formatGpa(gpa)} from ${formatCredits(credits)} graded credits. That is ${standing(gpa)}.`,
    'First class means a CGPA of 3.70 or above.',
  ];
  if (needed === 0) {
    lines.push('You are already in First Class. That is a big achievement. Keep the habits that got you here.');
    return lines.join('\n\n');
  }
  lines.push(
    `A new 3-credit A or A+ (4.00) would raise your CGPA to ${formatGpa(oneModule)}. That step still counts.`,
  );
  if (needed !== null) {
    lines.push(
      `The target is clear: at least ${formatCredits(needed)} more credits, each graded A or A+ (4.00), reaches 3.70.`,
    );
  }
  lines.push('StudyMate stores grade points, not marks out of 100. A and A+ are both 4.00.');
  return lines.join('\n\n');
}

function moduleSummary(module: Module) {
  const place = semesterLabel(module.year, module.semester);
  const grade = module.grade ? `${module.grade} (${formatGradePoint(module.grade)})` : 'no grade yet';
  const facts = `${moduleTitle(module)} is ${place}, ${formatCredits(module.credits)} credits, grade ${grade}.`;
  return `${facts}\n\n${gradeCheer(module.grade)}`;
}

function ambiguous(matches: Module[]) {
  const names = matches.map((module) => moduleTitle(module)).join(', ');
  return `I found a few matches: ${names}. Tell me the module code and we will look at the right one together.`;
}

function semesterReply(modules: Module[], year: YearNumber, semester: SemesterNumber) {
  const selected = modulesInSemester(modules, year, semester);
  const label = semesterLabel(year, semester);
  if (selected.length === 0) {
    return `${label} is still open. Add a module and we can start this semester strong.`;
  }
  const gpa = weightedGpa(selected);
  const credits = selected.reduce((sum, module) => sum + (module.grade ? module.credits : 0), 0);
  const note =
    gpa !== null && gpa >= FIRST_CLASS_GPA
      ? 'This semester is already at first-class level. Be proud of that.'
      : gpa !== null && gpa >= SECOND_UPPER_GPA
        ? 'This semester is in a good place. Keep going.'
        : 'Later modules can still lift this.';
  const facts = `${label} GPA is ${formatGpa(gpa)} from ${formatCredits(credits)} graded credits across ${selected.length} modules.`;
  return `${facts}\n\n${note}`;
}

export function replyTo(modules: Module[], text: string) {
  const question = text.trim();
  if (!question) {
    return `Type a question. I am on your side.\n\n${cheer(null)}`;
  }

  const summary = academicSummary(modules);
  const done = (body: string) => `${body}\n\n${cheer(summary.cgpa)}`;
  const quality = qualityPoints(modules);
  const matches = findModules(modules, question);
  const firstClass = asksFirstClass(question);
  const semester = findSemester(question);
  const grade = mentionedGrade(question);
  const credits = mentionedCredits(question);

  if (/lecture|reading progress|revision/i.test(question) && !firstClass) {
    const stats = lectureStats(modules.flatMap((module) => module.lectures));
    if (stats.total === 0) {
      return done('There are no lectures yet. Add the first one and start reading. A small start still counts.');
    }
    const percent = stats.ratio === null ? '—' : `${Math.round(stats.ratio * 100)}%`;
    return done(
      `${stats.complete} of ${stats.total} lectures are complete. Read ${stats.read}, Need Revision ${stats.revision}. Progress ${percent}. Every lecture you finish is a step forward.`,
    );
  }

  if (matches.length > 1 && (firstClass || /grade|gpa|marks?/i.test(question))) {
    return done(ambiguous(matches));
  }

  if (matches.length === 1 && firstClass) {
    const module = matches[0];
    const point = grade ? gradePoint(grade) : null;
    if (point !== null && module.grade && /\bif\b|instead/i.test(question)) {
      const old = gradePoint(module.grade) ?? 0;
      const nextQuality = round2(quality - module.credits * old + module.credits * point);
      const nextGpa = nextQuality / summary.completedCredits;
      return done(
        [
          `If ${moduleTitle(module)} changed from ${module.grade} to ${grade}, your CGPA would become ${formatGpa(nextGpa)}. Your saved grade stays as it is.`,
          firstClassPlan(summary.completedCredits, nextQuality),
        ].join('\n\n'),
      );
    }
    return done([moduleSummary(module), firstClassPlan(summary.completedCredits, quality)].join('\n\n'));
  }

  if (firstClass && credits !== null && matches.length === 0) {
    const point = grade ? (gradePoint(grade) ?? 4) : 4;
    const letter = grade ?? 'A';
    const next = project(summary.completedCredits, quality, credits, point);
    const higher = summary.cgpa === null || next + 1e-9 >= summary.cgpa;
    const step = higher
      ? 'That is a step forward.'
      : 'Your current CGPA is the stronger result. Future A grades can lift it again.';
    return done(
      [
        `A new ${formatCredits(credits)}-credit module graded ${letter} (${point.toFixed(2)}) would make your CGPA ${formatGpa(next)}. ${step}`,
        firstClassPlan(summary.completedCredits, quality),
      ].join('\n\n'),
    );
  }

  if (firstClass) return done(firstClassPlan(summary.completedCredits, quality));

  if (matches.length > 1) return done(ambiguous(matches));
  if (matches.length === 1) return done(moduleSummary(matches[0]));

  if (semester) return done(semesterReply(modules, semester.year, semester.semester));

  if (/cgpa|overall|\bgpa\b/i.test(question)) {
    if (summary.cgpa === null) {
      return done('A CGPA appears as soon as you save your first grade. That first result is a strong start.');
    }
    return done(
      `Your CGPA is ${formatGpa(summary.cgpa)} from ${formatCredits(summary.completedCredits)} graded credits. That is ${standing(summary.cgpa)}. You have ${summary.moduleCount} modules, and you are building something real.`,
    );
  }

  if (/^(hi|hello|hey)\b/i.test(question)) {
    return done(
      'Hello. You are doing well by staying on top of your results. Ask about your CGPA, a module grade, or a first class.',
    );
  }

  return done(
    'I can help with your saved modules and grades. Try: "What do I need for a first class?" or "What grade is Computer Networks?"',
  );
}
