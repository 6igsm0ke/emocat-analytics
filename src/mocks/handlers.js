import { delay, http, HttpResponse } from 'msw';
import { mockConfig } from './config';
import { buildSummary, createDb } from './db';

let db = createDb();

/** Tests call this to start each case from the same seed data. */
export function resetMockDb(now = new Date()) {
  db = createDb(now);
}

const API = '*/api';
const STATUSES = ['draft', 'pilot', 'active', 'retired'];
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

function authenticate(request) {
  const token = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  return db.users.find((u) => token === `mock-token-${u.id}`) ?? null;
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

const ESTIMATED_B = { easy: -1, medium: 0, hard: 1 };

export const handlers = [
  http.post(
    `${API}/auth/login`,
    endpoint(
      async ({ request }) => {
        const body = await request.json();
        const user = db.users.find((u) => u.email.toLowerCase() === body.email?.toLowerCase());
        if (!user || user.password !== body.password) return error(401, 'Invalid email or password.');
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
    endpoint(async ({ request, params, user }) => {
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
    endpoint(async ({ request, params }) => {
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
    endpoint(({ params }) => {
      const before = db.items.length;
      db.items = db.items.filter((i) => i.id !== params.itemId);
      return db.items.length === before ? error(404, 'Item not found.') : new HttpResponse(null, { status: 204 });
    }),
  ),

  http.get(
    `${API}/analytics/summary`,
    endpoint(() => HttpResponse.json(buildSummary(db, new Date()))),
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
