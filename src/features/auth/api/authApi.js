export function createAuthApi(http) {
  /**
   * Data-access contract of the auth feature. The store receives an implementation through DI.
   *
   * @typedef {object} AuthApi
   * @property {(credentials: import('../model/types').LoginCredentials) => Promise<import('../model/types').Session>} login
   * @property {() => Promise<import('../model/types').User>} me
   * @property {(update: import('../model/types').ProfileUpdate) => Promise<import('../model/types').User>} updateProfile
   * @property {() => Promise<void>} logout
   */
  return {
    login: (credentials) => http.post('/auth/login', credentials),
    me: () => http.get('/auth/me'),
    updateProfile: (update) => http.patch('/users/me', update),
    logout: () => http.post('/auth/logout'),
  };
}
