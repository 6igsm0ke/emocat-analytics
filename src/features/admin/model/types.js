/**
 * Domain types of the admin feature.
 *
 * @typedef {'teacher' | 'manager' | 'psychologist' | 'admin'} Role
 *
 * @typedef {object} AdminUser A staff account as an administrator sees it (never with a password).
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} jobTitle
 * @property {Role} role
 * @property {boolean} active
 * @property {string | null} lastActiveAt ISO time of the last sign-in; null if the user never signed in.
 *
 * @typedef {object} UsersQuery
 * @property {string} query Matches name or email, case-insensitively.
 * @property {Role | 'all'} role
 * @property {number} page 1-based.
 * @property {number} pageSize
 *
 * @typedef {object} UsersPage
 * @property {AdminUser[]} items
 * @property {number} total Users matching the query on all pages.
 * @property {number} page
 * @property {number} pageSize
 *
 * @typedef {object} InviteInput
 * @property {string} name
 * @property {string} email
 * @property {Role} role
 *
 * @typedef {object} UserPatch
 * @property {Role} [role]
 * @property {boolean} [active]
 *
 * @typedef {object} SchoolClass
 * @property {string} id
 * @property {string} name
 * @property {number} grade
 * @property {string | null} teacherId
 * @property {number} students
 *
 * @typedef {object} TeacherOption An active teacher who can lead a class.
 * @property {string} id
 * @property {string} name
 *
 * @typedef {object} ClassesOverview
 * @property {SchoolClass[]} classes
 * @property {TeacherOption[]} teachers
 */

export const ROLES = [
  { value: 'teacher', label: 'Teacher' },
  { value: 'manager', label: 'Manager' },
  { value: 'psychologist', label: 'Psychologist' },
  { value: 'admin', label: 'Administrator' },
];

export const roleLabel = (role) => ROLES.find((r) => r.value === role)?.label ?? role;

export const USERS_PAGE_SIZE = 8;
