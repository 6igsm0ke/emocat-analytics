const DAY = 86_400_000;
const isoDate = (d) => d.toISOString().slice(0, 10);
const round2 = (x) => Math.round(x * 100) / 100;

/** Small deterministic PRNG (mulberry32) so the synthetic data is identical on every run. */
function random(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  return { next, normal };
}

const SUBJECTS = [
  {
    id: 's-math',
    name: 'Mathematics',
    description: 'Algebra, geometry and data handling for lower secondary school.',
    gradeBand: 'Grades 7–9',
    color: '#0b6f8c',
    items: [
      ['Solve 3x + 7 = 22', 'Linear equations'],
      ['Which fraction is equivalent to 6/8?', 'Fractions'],
      ['Area of a triangle with base 10 cm and height 6 cm', 'Geometry'],
      ['Volume of a cube with a 4 cm edge', 'Geometry'],
      ['Probability of a sum of 7 with two dice', 'Probability'],
      ['Slope of the line through (1, 2) and (4, 11)', 'Linear functions'],
      ['Percentage increase from 80 to 100', 'Percentages'],
      ['Write 0.375 as a fraction in lowest terms', 'Decimals'],
      ['Simplify (2x²)³', 'Algebra'],
      ['Solve the system x + y = 10, x − y = 4', 'Systems of equations'],
    ],
    statuses: ['active', 'active', 'active', 'active', 'pilot', 'pilot', 'active', 'draft', 'retired', 'pilot'],
  },
  {
    id: 's-reading',
    name: 'Reading literacy',
    description: 'Understanding, interpreting and evaluating texts.',
    gradeBand: 'Grades 7–9',
    color: '#2a9d8f',
    items: [
      ['Main idea of the passage “Steppe winters”', 'Main idea'],
      ['Infer the author’s purpose in the opinion text', 'Inference'],
      ['Choose the best title for the article', 'Main idea'],
      ['Meaning of “meticulous” from context', 'Vocabulary'],
      ['Put the events of the story in order', 'Sequencing'],
      ['Which statement is a fact, not an opinion?', 'Evaluation'],
      ['Compare the two characters’ motives', 'Inference'],
      ['Find evidence for the claim in paragraph 3', 'Evidence'],
      ['Interpret the chart in the informational text', 'Non-continuous text'],
      ['Summarise the instructions in one sentence', 'Summary'],
    ],
    statuses: ['active', 'active', 'pilot', 'active', 'active', 'pilot', 'draft', 'active', 'pilot', 'retired'],
  },
  {
    id: 's-science',
    name: 'Science',
    description: 'Physics, chemistry and biology concepts and scientific reasoning.',
    gradeBand: 'Grades 7–9',
    color: '#e09a3e',
    items: [
      ['Which change of state releases heat?', 'States of matter'],
      ['Identify the independent variable in the experiment', 'Scientific method'],
      ['Why does a metal spoon feel colder than a wooden one?', 'Heat transfer'],
      ['Effect of removing a predator from the food chain', 'Ecology'],
      ['Balance the equation H₂ + O₂ → H₂O', 'Chemical reactions'],
      ['Unit of electrical resistance', 'Electricity'],
      ['Choose the diagram of a parallel circuit', 'Electricity'],
      ['Read speed from a distance–time graph', 'Motion'],
      ['Role of chlorophyll in photosynthesis', 'Biology'],
      ['Which rock forms from cooled magma?', 'Earth science'],
    ],
    statuses: ['active', 'pilot', 'active', 'active', 'draft', 'active', 'pilot', 'active', 'active', 'draft'],
  },
];

const AUTHORS = ['Demo Teacher', 'Dana Ospanova', 'Arman Kenzhebek', 'Aliya Nurlanova'];
const CLASSES = [
  { id: 'c-7a', name: '7A', grade: 7, teacherId: 'u-3', size: 30, shift: -0.35 },
  { id: 'c-8a', name: '8A', grade: 8, teacherId: 'u-1', size: 32, shift: -0.05 },
  { id: 'c-8b', name: '8B', grade: 8, teacherId: 'u-4', size: 29, shift: 0.15 },
  { id: 'c-9a', name: '9A', grade: 9, teacherId: null, size: 33, shift: 0.4 },
];

/** Every account signs in with the same demo password. `lastSeen` is in minutes before `now`. */
export const DEMO_PASSWORD = 'demo1234';
const STAFF = [
  ['u-2', 'School Admin', 'admin@emocat.dev', 'Deputy head for assessment', 'admin', 25],
  ['u-3', 'Dana Ospanova', 'dana.ospanova@emocat.dev', 'Mathematics teacher', 'teacher', 95],
  ['u-4', 'Arman Kenzhebek', 'arman.kenzhebek@emocat.dev', 'Physics teacher', 'teacher', 60 * 5],
  ['u-5', 'Aliya Nurlanova', 'aliya.nurlanova@emocat.dev', 'Reading literacy teacher', 'teacher', 60 * 26],
  ['u-14', 'Zarina Abenova', 'manager@emocat.dev', 'Assessment manager', 'manager', 25],
  ['u-6', 'Madina Seitova', 'madina.seitova@emocat.dev', 'School psychologist', 'psychologist', 45],
  ['u-7', 'Yerlan Abenov', 'yerlan.abenov@emocat.dev', 'Chemistry teacher', 'teacher', 60 * 24 * 3],
  ['u-8', 'Gulnara Tulegenova', 'gulnara.tulegenova@emocat.dev', 'Biology teacher', 'teacher', 60 * 7],
  ['u-9', 'Timur Akhmetov', 'timur.akhmetov@emocat.dev', 'Computer science teacher', 'teacher', 60 * 50],
  ['u-10', 'Saule Bekova', 'saule.bekova@emocat.dev', 'English teacher', 'teacher', 60 * 3],
  ['u-11', 'Nurlan Iskakov', 'nurlan.iskakov@emocat.dev', 'Geography teacher', 'teacher', 60 * 24 * 64],
  ['u-12', 'Zhanna Omarova', 'zhanna.omarova@emocat.dev', 'History teacher', 'teacher', 60 * 24 * 8],
  ['u-13', 'Bauyrzhan Sadykov', 'bauyrzhan.sadykov@emocat.dev', 'Kazakh language teacher', 'teacher', 60 * 30],
];
/** The one deactivated account: a teacher who has left the school. */
const INACTIVE = new Set(['u-11']);

const sigmoid = (x) => 1 / (1 + Math.exp(-x));

function pickEmotionBefore(theta, r) {
  const anxious = sigmoid(-1.1 - 0.9 * theta); // weaker students report anxiety more often
  const calm = Math.min(0.6, Math.max(0.15, 0.35 + 0.12 * theta));
  const x = r();
  return x < anxious ? 'anxious' : x < anxious + calm ? 'calm' : 'neutral';
}

/** Synthetic effect of the emotion-aware adaptation: some anxious students end the test calmer. */
function pickEmotionAfter(before, r) {
  const x = r();
  if (before === 'anxious') return x < 0.15 ? 'calm' : x < 0.55 ? 'neutral' : 'anxious';
  if (before === 'neutral') return x < 0.25 ? 'calm' : x < 0.95 ? 'neutral' : 'anxious';
  return x < 0.93 ? 'calm' : 'neutral';
}

export function createDb(now = new Date()) {
  const rng = random(20261214);

  const items = SUBJECTS.flatMap((subject, s) =>
    subject.items.map(([stem, topic], i) => {
      const status = subject.statuses[i];
      const b = round2(Math.max(-2.5, Math.min(2.5, -1.8 + (i * 3.6) / 9 + rng.normal() * 0.3)));
      const a = round2(0.7 + rng.next() * 1.3);
      const c = [0, 0.2, 0.25][(i + s) % 3];
      const responses =
        status === 'draft' ? 0 : status === 'pilot' ? [140, 230, 90, 260][(i + s) % 4] : 320 + Math.round(rng.next() * 600);
      const created = new Date(now.getTime() - (120 - i * 7 - s * 3) * DAY).toISOString();
      const updated = new Date(now.getTime() - ((i * 5 + s * 2) % 20) * DAY - (i % 4) * 3_600_000).toISOString();
      return {
        id: `i-${s + 1}${String(i + 1).padStart(2, '0')}`,
        subjectId: subject.id,
        stem,
        topic,
        status,
        irt: { a, b, c },
        responses,
        author: AUTHORS[(i + s) % AUTHORS.length],
        createdAt: created,
        updatedAt: updated,
      };
    }),
  );

  const sessions = [];
  let studentNo = 0;
  for (const cls of CLASSES) {
    for (let k = 0; k < cls.size; k++) {
      const studentId = `st-${++studentNo}`;
      const trueTheta = Math.max(-3, Math.min(3, cls.shift + rng.normal() * 0.9));
      const count = 2 + Math.floor(rng.next() * 2); // 2–3 sessions per student
      for (let n = 0; n < count; n++) {
        const weeksAgo = Math.min(7, Math.floor(rng.next() * 8));
        const completedAt = new Date(
          now.getTime() - weeksAgo * 7 * DAY - Math.floor(rng.next() * 5) * DAY - 3_600_000,
        ).toISOString();
        const theta = round2(Math.max(-3, Math.min(3, trueTheta + rng.normal() * 0.25)));
        const testLength = Math.max(8, Math.min(25, Math.round(11 + 2.2 * Math.abs(theta) + rng.normal() * 2)));
        const before = pickEmotionBefore(theta, rng.next);
        sessions.push({
          studentId,
          classId: cls.id,
          completedAt,
          theta,
          testLength,
          before,
          after: pickEmotionAfter(before, rng.next),
        });
      }
    }
  }

  const minutesAgo = (m) => new Date(now.getTime() - m * 60_000).toISOString();

  return {
    users: [
      {
        id: 'u-1',
        name: 'Demo Teacher',
        email: 'teacher@emocat.dev',
        password: 'demo1234',
        jobTitle: 'Mathematics teacher',
        role: 'teacher',
        active: true,
        lastActiveAt: minutesAgo(10),
      },
      ...STAFF.map(([id, name, email, jobTitle, role, lastSeen]) => ({
        id,
        name,
        email,
        password: DEMO_PASSWORD,
        jobTitle,
        role,
        active: !INACTIVE.has(id),
        lastActiveAt: minutesAgo(lastSeen),
      })),
    ],
    subjects: SUBJECTS.map(({ id, name, description, gradeBand, color }) => ({ id, name, description, gradeBand, color })),
    items,
    classes: CLASSES.map(({ id, name, grade, teacherId }) => ({ id, name, grade, teacherId })),
    sessions,
    notifications: [
      {
        id: 'n-1',
        title: 'Elevated anxiety in 7A',
        message: '8 students reported high anxiety before today’s test. The school psychologist was notified.',
        kind: 'warning',
        createdAt: minutesAgo(40),
        read: false,
      },
      {
        id: 'n-2',
        title: 'Session completed',
        message: 'Class 8B finished the adaptive mathematics test (29 students, mean length 12.4 items).',
        kind: 'success',
        createdAt: minutesAgo(190),
        read: false,
      },
      {
        id: 'n-3',
        title: 'Calibration finished',
        message: '6 pilot items in Reading literacy have new IRT estimates.',
        kind: 'info',
        createdAt: minutesAgo(60 * 27),
        read: true,
      },
      {
        id: 'n-4',
        title: 'Welcome to EmoCAT',
        message: 'Start in the item bank or open the dashboard to see class results.',
        kind: 'info',
        createdAt: minutesAgo(60 * 24 * 6),
        read: true,
      },
    ],
    nextId: 1000,
  };
}

export const RESPONSE_COUNT = 5000;

/**
 * The response log: one row per answer. It has its own random stream, so the rest of the data does not change.
 * The test is adaptive, so of three candidate items the one closest to the session's θ is given. Two items
 * answer to a wrong key on purpose, so that the fit statistics have something to find.
 */
export function createResponses(db, count = RESPONSE_COUNT) {
  const rng = random(20261221);
  const items = db.items.filter((i) => i.status !== 'draft');
  const subjectName = new Map(db.subjects.map((s) => [s.id, s.name]));
  const className = new Map(db.classes.map((c) => [c.id, c.name]));
  const broken = new Set([items[3].id, items[15].id]);
  const pick = (list) => list[Math.floor(rng.next() * list.length)];

  return Array.from({ length: count }, (_, i) => {
    const sessionNo = Math.floor(rng.next() * db.sessions.length);
    const { theta, classId, completedAt } = db.sessions[sessionNo];
    const item = [pick(items), pick(items), pick(items)].reduce((best, next) =>
      Math.abs(next.irt.b - theta) < Math.abs(best.irt.b - theta) ? next : best,
    );
    const { a, b, c } = item.irt;
    const p = broken.has(item.id) ? 0.25 : c + (1 - c) * sigmoid(a * (theta - b));
    return {
      id: `r-${String(i + 1).padStart(5, '0')}`,
      session: `S-${String(sessionNo + 1).padStart(4, '0')}`,
      className: className.get(classId),
      itemId: item.id,
      stem: item.stem,
      topic: item.topic,
      subject: subjectName.get(item.subjectId),
      irt: item.irt,
      theta,
      correct: rng.next() < p,
      seconds: Math.max(4, Math.round(Math.exp(3.4 + rng.normal() * 0.5))),
      answeredAt: new Date(Date.parse(completedAt) - Math.floor(rng.next() * 40) * 60_000).toISOString(),
    };
  });
}

/** Monday 00:00 UTC of the week containing `date`. */
export function weekStart(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  return new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * DAY);
}

const mean = (xs) => (xs.length === 0 ? 0 : xs.reduce((s, x) => s + x, 0) / xs.length);

export function buildSummary(db, now) {
  // Latest session per student gives the current ability estimate.
  const latest = new Map();
  for (const s of db.sessions) {
    const prev = latest.get(s.studentId);
    if (!prev || prev.completedAt < s.completedAt) latest.set(s.studentId, s);
  }
  const students = [...latest.values()];
  const share = (list, pick) => (list.length === 0 ? 0 : list.filter(pick).length / list.length);

  const bins = Array.from({ length: 12 }, (_, i) => ({ from: -3 + i * 0.5, to: -2.5 + i * 0.5, students: 0 }));
  for (const s of students) bins[Math.min(11, Math.max(0, Math.floor((s.theta + 3) / 0.5)))].students++;

  const thisWeek = weekStart(now).getTime();
  const weeklySessions = Array.from({ length: 8 }, (_, i) => {
    const start = thisWeek - (7 - i) * 7 * DAY;
    const inWeek = db.sessions.filter((s) => {
      const at = Date.parse(s.completedAt);
      return at >= start && at < start + 7 * DAY;
    });
    return {
      weekStart: isoDate(new Date(start)),
      sessions: inWeek.length,
      meanTestLength: round2(mean(inWeek.map((s) => s.testLength))),
    };
  });

  return {
    generatedAt: now.toISOString(),
    synthetic: true,
    totals: {
      students: students.length,
      sessions: db.sessions.length,
      activeItems: db.items.filter((i) => i.status === 'active').length,
      meanTheta: round2(mean(students.map((s) => s.theta))),
      meanTestLength: round2(mean(db.sessions.map((s) => s.testLength))),
      preTestAnxietyShare: round2(share(db.sessions, (s) => s.before === 'anxious')),
    },
    abilityDistribution: bins,
    emotionBeforeAfter: ['calm', 'neutral', 'anxious'].map((state) => ({
      state,
      before: round2(share(db.sessions, (s) => s.before === state)),
      after: round2(share(db.sessions, (s) => s.after === state)),
    })),
    byClass: db.classes.map((cls) => {
      const inClass = students.filter((s) => s.classId === cls.id);
      const sessions = db.sessions.filter((s) => s.classId === cls.id);
      return {
        classId: cls.id,
        className: cls.name,
        students: inClass.length,
        meanTheta: round2(mean(inClass.map((s) => s.theta))),
        preTestAnxietyShare: round2(share(sessions, (s) => s.before === 'anxious')),
      };
    }),
    weeklySessions,
  };
}
