/** Public API of the auth feature. Other layers import only from here. */
export { createAuthApi } from './api/authApi';
export {
  authSlice,
  login,
  logout,
  restoreSession,
  selectCurrentUser,
  selectIsAdmin,
  selectSessionStatus,
  sessionExpired,
} from './model/authSlice';
export { RequireAuth } from './ui/RequireAuth';
export { RequireRole } from './ui/RequireRole';
export { UserMenu } from './ui/UserMenu';
export { default as LoginPage } from './ui/LoginPage';
export { default as ProfilePage } from './ui/ProfilePage';

/** @typedef {import('./model/authSlice').AuthDeps} AuthDeps */
/** @typedef {import('./api/authApi').AuthApi} AuthApi */
