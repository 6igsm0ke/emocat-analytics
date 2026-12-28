/** Public API of the auth feature. Other layers import only from here. */
export { createAuthApi } from './api/authApi';
export {
  authSlice,
  login,
  logout,
  restoreSession,
  selectCurrentUser,
  selectPermissions,
  selectSessionStatus,
  sessionExpired,
} from './model/authSlice';
export { RequireAuth } from './ui/RequireAuth';
export { RequirePermission } from './ui/RequirePermission';
export { UserMenu } from './ui/UserMenu';
export const LoginPage = () => import('./ui/LoginPage');
export const ProfilePage = () => import('./ui/ProfilePage');

/** @typedef {import('./model/authSlice').AuthDeps} AuthDeps */
/** @typedef {import('./api/authApi').AuthApi} AuthApi */
