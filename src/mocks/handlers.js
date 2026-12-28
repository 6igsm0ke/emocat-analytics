import { delay, http, HttpResponse } from 'msw';
import { mockConfig } from './config';
import { buildSummary, createDb, createResponses, DEMO_PASSWORD } from './db';
import { may } from './permissions';
import { createStudents, searchStudents, studentProfile, studentWellbeing } from './students';

let db = createDb();

/** Tests call this to start each case from the same seed data. */
export function resetMockDb(now = new Date()) {
  db = createDb(now);
}

const API = '*/api';
const STATUSES = ['draft', 'pilot', 'active', 'retired'];
const ROLES = ['teacher', 'manager', 'psychologist', 'admin'];
const JOB_TITLES = {
  teacher: 'Teacher',
  manager: 'Assessment manager',
  psychologist: 'School psychologist',
  admin: 'Administrator',
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Business rule of the backend: an item needs this many pilot responses before it can be activated. */
export const MIN_RESPONSES_TO_ACTIVATE = 200;

const publicUser = ({ password: _password, ...user }) => user;
const error = (status, message) => HttpResponse.json({ message }, { status });

/** Applies the configured latency and random failures to every endpoint. */
async function simulateNetwork() {
  await delay(mockConfig.latencyMs);
  if (Math.random() < mockConfig.failureRate) return error(500, 'Simulated server error (mock API failure rate).');
  return null;
}

/** A deactivated account's token stops working at once: every request answers 401. */
function authenticate(request) {
  const token = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  return db.users.find((u) => u.active && token === `mock-token-${u.id}`) ?? null;
}

/** Wraps a handler with latency, failure injection and (optionally) authentication. */
function endpoint(handler, options = { auth: true }) {
  return async ({ request, params }) => {
    const simulated = await simulateNetwork();
    if (simulated) return simulated;
    const user = authenticate(request);
    if (options.auth !== false && !user) return error(401, 'Your session has expired. Please sign in again.');
    return handler({ request, params, user: user });
  };
}

/** Like `endpoint`, but the caller's role must hold the permission. */
function guarded(permission, handler, message = 'Your role does not allow this.') {
  return endpoint((context) => (may(context.user, permission) ? handler(context) : error(403, message)));
}
const adminEndpoint = (handler) => guarded('users:manage', handler, 'Only administrators can do this.');

const allStudents = () => (db.students ??= createStudents(db));
/** A teacher sees the classes they lead, everyone else sees the whole school. */
const visibleClasses = (user) => (user.role === 'teacher' ? db.classes.filter((c) => c.teacherId === user.id) : db.classes);

/** Wraps a handler that is about one student: checks the permission, then the student, then the class. */
function studentEndpoint(permission, handler) {
  return guarded(permission, ({ params, user }) => {
    const student = allStudents().find((s) => s.id === params.studentId);
    if (!student) return error(404, 'There is no such student.');
    const cls = visibleClasses(user).find((c) => c.id === student.classId);
    if (!cls) return error(403, 'This student is in a class you do not lead.');
    return handler(student, cls);
  });
}

const isActiveTeacher = (user) => Boolean(user?.active && user.role === 'teacher');
const activeTeachers = () =>
  db.users
    .filter(isActiveTeacher)
    .map(({ id, name }) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
const studentCount = (classId) => new Set(db.sessions.filter((s) => s.classId === classId).map((s) => s.studentId)).size;
const classView = (cls) => ({ ...cls, students: studentCount(cls.id) });
const positiveInt = (value, fallback) => {
  const n = Number.parseInt(value ?? '', 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

const ESTIMATED_B = { easy: -1, medium: 0, hard: 1 };

export const handlers = [
  http.post(
    `${API}/auth/login`,
    endpoint(
      async ({ request }) => {
        const body = await request.json();
        const user = db.users.find((u) => u.email.toLowerCase() === body.email?.toLowerCase());
        if (!user || user.password !== body.password) return error(401, 'Invalid email or password.');
        if (!user.active) return error(403, 'This account is deactivated. Ask your administrator.');
        user.lastActiveAt = new Date().toISOString();
        return HttpResponse.json({ token: `mock-token-${user.id}`, user: publicUser(user) });
      },
      { auth: false },
    ),
  ),
  http.get(
    `${API}/auth/me`,
    endpoint(({ user }) => HttpResponse.json(publicUser(user))),
  ),
  http.post(
    `${API}/auth/logout`,
    endpoint(() => new HttpResponse(null, { status: 204 }), { auth: false }),
  ),
  http.patch(
    `${API}/users/me`,
    endpoint(async ({ request, user }) => {
      const body = await request.json();
      if (!body.name || body.name.trim().length < 2) return error(422, 'Name must be at least 2 characters.');
      Object.assign(user, { name: body.name.trim(), jobTitle: (body.jobTitle ?? user.jobTitle).trim() });
      return HttpResponse.json(publicUser(user));
    }),
  ),

  http.get(
    `${API}/subjects`,
    endpoint(() => HttpResponse.json(db.subjects)),
  ),
  http.get(
    `${API}/subjects/:subjectId/items`,
    endpoint(({ params }) => {
      if (!db.subjects.some((s) => s.id === params.subjectId)) return error(404, 'Subject not found.');
      return HttpResponse.json(db.items.filter((i) => i.subjectId === params.subjectId));
    }),
  ),
  http.post(
    `${API}/subjects/:subjectId/items`,
    guarded('items:draft', async ({ request, params, user }) => {
      const body = await request.json();
      if (!body.stem || body.stem.trim().length < 5) return error(422, 'Question text must be at least 5 characters.');
      const now = new Date().toISOString();
      const item = {
        id: `i-${db.nextId++}`,
        subjectId: params.subjectId,
        stem: body.stem.trim(),
        topic: body.topic?.trim() || 'General',
        status: 'draft',
        // Provisional parameters: author's difficulty estimate, typical a, 4-option guessing.
        irt: { a: 1, b: ESTIMATED_B[body.difficulty ?? 'medium'], c: 0.25 },
        responses: 0,
        author: user.name,
        createdAt: now,
        updatedAt: now,
      };
      db.items.push(item);
      return HttpResponse.json(item, { status: 201 });
    }),
  ),
  http.patch(
    `${API}/items/:itemId`,
    guarded('items:manage', async ({ request, params }) => {
      const item = db.items.find((i) => i.id === params.itemId);
      if (!item) return error(404, 'Item not found.');
      const body = await request.json();
      if (!body.status || !STATUSES.includes(body.status)) return error(422, 'Unknown status.');
      if (body.status === 'active' && item.responses < MIN_RESPONSES_TO_ACTIVATE) {
        return error(
          422,
          `“${item.stem}” has ${item.responses} pilot responses; at least ${MIN_RESPONSES_TO_ACTIVATE} are needed to trust its IRT estimates.`,
        );
      }
      item.status = body.status;
      item.updatedAt = new Date().toISOString();
      return HttpResponse.json(item);
    }),
  ),
  http.delete(
    `${API}/items/:itemId`,
    guarded('items:manage', ({ params }) => {
      const before = db.items.length;
      db.items = db.items.filter((i) => i.id !== params.itemId);
      return db.items.length === before ? error(404, 'Item not found.') : new HttpResponse(null, { status: 204 });
    }),
  ),

  http.get(
    `${API}/responses`,
    // Built on first use: the other pages do not pay for 5,000 rows.
    guarded('responses:view', () => HttpResponse.json((db.responses ??= createResponses(db)))),
  ),

  http.get(
    `${API}/students`,
    guarded('students:view', ({ request, user }) => {
      const params = new URL(request.url).searchParams;
      const classes = visibleClasses(user).map(({ id, name }) => ({ id, name }));
      const matches = searchStudents(allStudents(), classes, params);
      const pageSize = Math.min(100, positiveInt(params.get('pageSize'), 10));
      const page = positiveInt(params.get('page'), 1);
      return HttpResponse.json({ items: matches.slice((page - 1) * pageSize, page * pageSize), total: matches.length, classes });
    }),
  ),
  http.get(
    `${API}/students/:studentId`,
    studentEndpoint('students:view', (student, cls) => HttpResponse.json(studentProfile(student, allStudents(), cls))),
  ),
  http.get(
    `${API}/students/:studentId/wellbeing`,
    studentEndpoint('students:wellbeing', (student) => HttpResponse.json(studentWellbeing(student))),
  ),

  http.get(
    `${API}/analytics/summary`,
    endpoint(() => HttpResponse.json(buildSummary(db, new Date()))),
  ),

  // ---- Administration. Search and paging run on the server, so the list scales to thousands of users. ----
  http.get(
    `${API}/admin/users`,
    adminEndpoint(({ request }) => {
      const url = new URL(request.url);
      const query = (url.searchParams.get('query') ?? '').trim().toLowerCase();
      const role = url.searchParams.get('role') ?? '';
      const pageSize = Math.min(100, positiveInt(url.searchParams.get('pageSize'), 8));
      const page = positiveInt(url.searchParams.get('page'), 1);
      const matches = db.users
        .filter((u) => role === '' || role === 'all' || u.role === role)
        .filter((u) => query === '' || u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query))
        .sort((a, b) => a.name.localeCompare(b.name));
      const items = matches.slice((page - 1) * pageSize, page * pageSize).map(publicUser);
      return HttpResponse.json({ items, total: matches.length, page, pageSize });
    }),
  ),
  http.post(
    `${API}/admin/users`,
    adminEndpoint(async ({ request }) => {
      const body = await request.json();
      const name = body.name?.trim() ?? '';
      const email = body.email?.trim().toLowerCase() ?? '';
      if (name.length < 2) return error(422, 'Name must be at least 2 characters.');
      if (!EMAIL.test(email)) return error(422, 'Enter a valid email address.');
      if (!ROLES.includes(body.role)) return error(422, 'Unknown role.');
      if (db.users.some((u) => u.email.toLowerCase() === email)) return error(409, 'A user with this email already exists.');
      const user = {
        id: `u-${db.nextId++}`,
        name,
        email,
        password: DEMO_PASSWORD,
        jobTitle: JOB_TITLES[body.role],
        role: body.role,
        active: true,
        lastActiveAt: null,
      };
      db.users.push(user);
      return HttpResponse.json(publicUser(user), { status: 201 });
    }),
  ),
  http.patch(
    `${API}/admin/users/:id`,
    adminEndpoint(async ({ request, params, user: me }) => {
      const target = db.users.find((u) => u.id === params.id);
      if (!target) return error(404, 'User not found.');
      const body = await request.json();
      if (body.role !== undefined && !ROLES.includes(body.role)) return error(422, 'Unknown role.');
      if (body.active !== undefined && typeof body.active !== 'boolean') return error(422, 'Active must be true or false.');
      const demotesSelf = body.role !== undefined && body.role !== 'admin';
      if (target.id === me.id && (demotesSelf || body.active === false)) {
        return error(409, 'You cannot remove your own administrator rights.');
      }
      if (body.role !== undefined) target.role = body.role;
      if (body.active !== undefined) target.active = body.active;
      // A class is led only by an active teacher: leaving that role frees the user's classes.
      if (!isActiveTeacher(target)) {
        db.classes.filter((c) => c.teacherId === target.id).forEach((c) => (c.teacherId = null));
      }
      return HttpResponse.json(publicUser(target));
    }),
  ),
  http.get(
    `${API}/admin/classes`,
    adminEndpoint(() => HttpResponse.json({ classes: db.classes.map(classView), teachers: activeTeachers() })),
  ),
  http.patch(
    `${API}/admin/classes/:id`,
    adminEndpoint(async ({ request, params }) => {
      const cls = db.classes.find((c) => c.id === params.id);
      if (!cls) return error(404, 'Class not found.');
      const { teacherId = null } = await request.json();
      if (teacherId !== null && !isActiveTeacher(db.users.find((u) => u.id === teacherId))) {
        return error(422, 'Only an active teacher can lead a class.');
      }
      cls.teacherId = teacherId;
      return HttpResponse.json(classView(cls));
    }),
  ),

  http.get(
    `${API}/notifications`,
    endpoint(() => HttpResponse.json(db.notifications)),
  ),
  http.patch(
    `${API}/notifications/:id`,
    endpoint(({ params }) => {
      const notification = db.notifications.find((n) => n.id === params.id);
      if (!notification) return error(404, 'Notification not found.');
      notification.read = true;
      return HttpResponse.json(notification);
    }),
  ),
  http.post(
    `${API}/notifications/read-all`,
    endpoint(() => {
      db.notifications.forEach((n) => (n.read = true));
      return new HttpResponse(null, { status: 204 });
    }),
  ),
];
