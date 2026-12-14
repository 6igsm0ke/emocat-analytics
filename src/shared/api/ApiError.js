/** Error raised by the HTTP client for any failed request. */
export class ApiError extends Error {
  status;

  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }

  get isUnauthorized() {
    return this.status === 401;
  }
}
