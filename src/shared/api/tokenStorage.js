const KEY = 'emocat:token';

/**
 * Abstraction over where the session token lives, so it can be swapped in tests.
 *
 * @typedef {object} TokenStorage
 * @property {() => string | null} get
 * @property {(token: string) => void} set
 * @property {() => void} clear
 */

export function createSessionTokenStorage(storage = globalThis.sessionStorage) {
  let memory = null;
  return {
    get: () => storage?.getItem(KEY) ?? memory,
    set: (token) => {
      memory = token;
      storage?.setItem(KEY, token);
    },
    clear: () => {
      memory = null;
      storage?.removeItem(KEY);
    },
  };
}

export function createMemoryTokenStorage(initial = null) {
  let token = initial;
  return {
    get: () => token,
    set: (value) => {
      token = value;
    },
    clear: () => {
      token = null;
    },
  };
}
