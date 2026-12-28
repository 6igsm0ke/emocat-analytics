import { permissionsOf, ROLE_PERMISSIONS } from '@/features/auth/model/permissions';
import { SERVER_PERMISSIONS } from '@/mocks/permissions';

const USERS = { teacher: 'u-1', manager: 'u-14', psychologist: 'u-6', admin: 'u-2' };
const STUDENT_OF_8A = 'st-31'; // 7A has 30 students; Demo Teacher leads 8A

/** One request per permission. `body` makes a write that is refused as invalid (422) if the role is allowed. */
const REQUESTS = {
  'students:view': ['GET', `/students/${STUDENT_OF_8A}`],
  'students:wellbeing': ['GET', `/students/${STUDENT_OF_8A}/wellbeing`],
  'items:draft': ['POST', '/subjects/s-math/items', {}],
  'items:manage': ['PATCH', '/items/i-101', {}],
  'responses:view': ['GET', '/responses'],
  'users:manage': ['GET', '/admin/users'],
};

const call = async (userId, [method, path, body]) => {
  const response = await fetch(`http://localhost/api${path}`, {
    method,
    headers: { Authorization: `Bearer mock-token-${userId}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  return response.status;
};

describe('permissions', () => {
  it('are the same in the browser and on the server', () => {
    expect(SERVER_PERMISSIONS).toEqual(ROLE_PERMISSIONS);
  });

  it('give an unknown role nothing', () => {
    for (const role of [undefined, 'guest', 'constructor']) expect(permissionsOf(role)).toEqual([]);
  });

  describe.each(Object.entries(USERS))('%s', (role, userId) => {
    it.each(Object.entries(REQUESTS))('%s is enforced by the server', async (permission, request) => {
      const status = await call(userId, request);
      if (ROLE_PERMISSIONS[role].includes(permission)) expect([200, 422]).toContain(status);
      else expect(status).toBe(403);
    });
  });

  it('limit a teacher to the classes they lead', async () => {
    expect(await call(USERS.teacher, ['GET', '/students/st-1'])).toBe(403); // 7A
    expect(await call(USERS.manager, ['GET', '/students/st-1'])).toBe(200);
  });

  it('do not matter without a session', async () => {
    expect(await call('nobody', ['GET', '/students'])).toBe(401);
  });
});
