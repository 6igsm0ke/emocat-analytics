/**
 * The backend's own copy of the access rules: a server must not trust the browser's.
 * `test/permissions.test.js` fails if the two tables drift apart.
 */
export const SERVER_PERMISSIONS = {
  teacher: ['students:view', 'items:draft'],
  manager: ['students:view', 'items:draft', 'items:manage', 'responses:view'],
  psychologist: ['students:view', 'students:wellbeing'],
  admin: ['students:view', 'items:draft', 'items:manage', 'responses:view', 'users:manage'],
};

export const may = (user, permission) => SERVER_PERMISSIONS[user.role]?.includes(permission) ?? false;
