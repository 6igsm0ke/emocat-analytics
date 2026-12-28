/**
 * Who may do what. The interface asks for a permission, never for a role, so a new role is one line here.
 * This table only decides what to show: the server has its own and checks every request.
 *
 * @typedef {'teacher' | 'manager' | 'psychologist' | 'admin'} Role
 * @typedef {'students:view' | 'students:wellbeing' | 'items:draft' | 'items:manage' | 'responses:view' | 'users:manage'} Permission
 */

/** @type {Record<Role, readonly Permission[]>} */
export const ROLE_PERMISSIONS = Object.freeze({
  /** The regular user. The server also limits a teacher to the students of the classes they lead. */
  teacher: ['students:view', 'items:draft'],
  manager: ['students:view', 'items:draft', 'items:manage', 'responses:view'],
  /** The only role that sees how one student felt; not even an administrator does. */
  psychologist: ['students:view', 'students:wellbeing'],
  admin: ['students:view', 'items:draft', 'items:manage', 'responses:view', 'users:manage'],
});

const NONE = Object.freeze([]);

/** An unknown role gets nothing. */
export const permissionsOf = (role) => (Object.hasOwn(ROLE_PERMISSIONS, role ?? '') ? ROLE_PERMISSIONS[role] : NONE);

const AUDIENCE = { teacher: 'Teachers', manager: 'Managers', psychologist: 'Psychologists', admin: 'Administrators' };

/** "Managers and administrators": the roles that hold a permission, for the "no access" page. */
export function audienceOf(permission) {
  const names = Object.keys(ROLE_PERMISSIONS)
    .filter((role) => ROLE_PERMISSIONS[role].includes(permission))
    .map((role, i) => (i === 0 ? AUDIENCE[role] : AUDIENCE[role].toLowerCase()));
  return names.length < 2 ? (names[0] ?? 'Nobody') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}
