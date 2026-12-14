export function createAdminApi(http) {
  /**
   * Data-access contract of the admin feature. Search and paging run on the server,
   * so the client never holds more than one page of users.
   *
   * @typedef {object} AdminApi
   * @property {(query: import('../model/types').UsersQuery, signal?: AbortSignal) => Promise<import('../model/types').UsersPage>} listUsers
   * @property {(input: import('../model/types').InviteInput) => Promise<import('../model/types').AdminUser>} inviteUser
   * @property {(id: string, patch: import('../model/types').UserPatch) => Promise<import('../model/types').AdminUser>} updateUser
   * @property {() => Promise<import('../model/types').ClassesOverview>} listClasses
   * @property {(classId: string, teacherId: string | null) => Promise<import('../model/types').SchoolClass>} assignTeacher
   */
  return {
    listUsers: ({ query = '', role = 'all', page = 1, pageSize = 8 }, signal) => {
      const params = new URLSearchParams({ query, role, page: String(page), pageSize: String(pageSize) });
      return http.get(`/admin/users?${params}`, { signal });
    },
    inviteUser: (input) => http.post('/admin/users', input),
    updateUser: (id, patch) => http.patch(`/admin/users/${encodeURIComponent(id)}`, patch),
    listClasses: () => http.get('/admin/classes'),
    assignTeacher: (classId, teacherId) => http.patch(`/admin/classes/${encodeURIComponent(classId)}`, { teacherId }),
  };
}
