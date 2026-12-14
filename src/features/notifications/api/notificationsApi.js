export function createNotificationsApi(http) {
  /**
   * @typedef {object} NotificationsApi
   * @property {() => Promise<import('../model/types').AppNotification[]>} list
   * @property {(id: string) => Promise<import('../model/types').AppNotification>} markRead
   * @property {() => Promise<void>} markAllRead
   */
  return {
    list: () => http.get('/notifications'),
    markRead: (id) => http.patch(`/notifications/${encodeURIComponent(id)}`, { read: true }),
    markAllRead: () => http.post('/notifications/read-all'),
  };
}
