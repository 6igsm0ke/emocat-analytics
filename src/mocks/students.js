const FIRST = [
  'Aida',
  'Alikhan',
  'Amina',
  'Arsen',
  'Asel',
  'Ayan',
  'Dariga',
  'Daulet',
  'Diana',
  'Erlan',
  'Inkar',
  'Kamila',
  'Madi',
  'Nurai',
  'Olzhas',
  'Sabina',
  'Sanzhar',
  'Tomiris',
  'Yerkebulan',
  'Zhanel',
];
const LAST = ['Abdi', 'Akhmet', 'Bolat', 'Ertay', 'Iskak', 'Kassym', 'Marat', 'Omar', 'Rakhim', 'Sadyk', 'Tulegen'];

const mean = (xs) => xs.reduce((sum, x) => sum + x, 0) / xs.length;
const round2 = (x) => Math.round(x * 100) / 100;

/** The students behind the test sessions. The names are invented; 20 and 11 share no factor, so none repeats. */
export function createStudents(db) {
  const byStudent = new Map();
  for (const s of db.sessions) byStudent.set(s.studentId, [...(byStudent.get(s.studentId) ?? []), s]);
  return [...byStudent].map(([id, sessions], i) => {
    const sorted = sessions.toSorted((a, b) => b.completedAt.localeCompare(a.completedAt));
    return {
      id,
      name: `${FIRST[i % FIRST.length]} ${LAST[i % LAST.length]}`,
      classId: sorted[0].classId,
      theta: sorted[0].theta,
      sessions: sorted,
    };
  });
}

const LEVELS = { low: (t) => t < -0.5, medium: (t) => t >= -0.5 && t <= 0.5, high: (t) => t > 0.5 };
const ORDER = {
  name: (a, b) => a.name.localeCompare(b.name),
  'theta-asc': (a, b) => a.theta - b.theta,
  'theta-desc': (a, b) => b.theta - a.theta,
};

/** `allowed`: the classes this user may see. Filters can narrow that set but never widen it. */
export function searchStudents(students, allowed, params) {
  const q = (params.get('q') ?? '').trim().toLowerCase();
  const classId = params.get('class');
  const level = LEVELS[params.get('level')];
  const className = new Map(allowed.map((c) => [c.id, c.name]));
  return students
    .filter((s) => className.has(s.classId))
    .filter((s) => !classId || s.classId === classId)
    .filter((s) => !level || level(s.theta))
    .filter((s) => s.name.toLowerCase().includes(q))
    .sort(ORDER[params.get('sort')] ?? ORDER.name)
    .map((s) => ({ id: s.id, name: s.name, className: className.get(s.classId), theta: s.theta }));
}

/** Without a word about emotions: those have an endpoint of their own. */
export function studentProfile(student, students, cls) {
  const classmates = students.filter((s) => s.classId === student.classId);
  return {
    id: student.id,
    name: student.name,
    className: cls.name,
    theta: student.theta,
    classTheta: round2(mean(classmates.map((s) => s.theta))),
    sessions: student.sessions.map(({ completedAt, theta, testLength }) => ({ completedAt, theta, testLength })),
  };
}

export const studentWellbeing = (student) =>
  student.sessions.map(({ completedAt, before, after }) => ({ completedAt, before, after }));
