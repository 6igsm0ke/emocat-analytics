import { ApiError } from './ApiError';

/**
 * Minimal transport contract used by every feature's data-access layer.
 *
 * @typedef {object} HttpClient
 * @property {<T>(path: string, options?: { signal?: AbortSignal }) => Promise<T>} get
 * @property {<T>(path: string, body?: unknown, options?: { signal?: AbortSignal }) => Promise<T>} post
 * @property {<T>(path: string, body?: unknown, options?: { signal?: AbortSignal }) => Promise<T>} patch
 * @property {<T>(path: string, options?: { signal?: AbortSignal }) => Promise<T>} delete
 *
 * @typedef {object} HttpClientConfig
 * @property {string} baseUrl
 * @property {() => string | null} [getToken] Returns the current bearer token; injected so the client stays storage-agnostic.
 * @property {() => void} [onUnauthorized] Called on HTTP 401 so the app can end the session.
 * @property {typeof fetch} [fetchFn]
 */

export function createHttpClient(config) {
  const { baseUrl, getToken, onUnauthorized } = config;
  const fetchFn = config.fetchFn ?? ((...args) => fetch(...args));

  async function request(method, path, body, options) {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const token = getToken?.();
    if (token) headers.Authorization = `Bearer ${token}`;

    let response;
    try {
      response = await fetchFn(`${baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: options?.signal,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error;
      throw new ApiError(0, 'Network error: the server could not be reached.');
    }

    if (response.status === 401) onUnauthorized?.();

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      throw new ApiError(response.status, payload?.message ?? `Request failed with status ${response.status}`);
    }

    if (response.status === 204) return undefined;
    return await response.json();
  }

  return {
    get: (path, options) => request('GET', path, undefined, options),
    post: (path, body, options) => request('POST', path, body, options),
    patch: (path, body, options) => request('PATCH', path, body, options),
    delete: (path, options) => request('DELETE', path, undefined, options),
  };
}
