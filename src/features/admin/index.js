/** Public API of the admin feature. */
export { createAdminApi } from './api/adminApi';
export { adminSlice, assignTeacher, inviteUser, updateUser } from './model/adminSlice';
export { roleLabel } from './model/types';
export const AdminPage = () => import('./ui/AdminPage');

/** @typedef {import('./model/adminSlice').AdminDeps} AdminDeps */
/** @typedef {import('./api/adminApi').AdminApi} AdminApi */
