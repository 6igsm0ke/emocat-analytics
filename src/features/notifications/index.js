/** Public API of the notifications feature. */
export { createNotificationsApi } from './api/notificationsApi';
export { fetchNotifications, notificationPushed, notificationsSlice, selectUnreadCount } from './model/notificationsSlice';
export { NotificationBell } from './ui/NotificationBell';
export const NotificationsPage = () => import('./ui/NotificationsPage');

/** @typedef {import('./model/notificationsSlice').NotificationsDeps} NotificationsDeps */
/** @typedef {import('./api/notificationsApi').NotificationsApi} NotificationsApi */
