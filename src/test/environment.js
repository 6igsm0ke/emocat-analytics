import { builtinEnvironments } from 'vitest/environments';

const { jsdom } = builtinEnvironments;

/**
 * jsdom, but with Node's own AbortController and AbortSignal.
 *
 * jsdom replaces both globals with its own implementation, while `fetch` and `Request` stay
 * Node's. Since Node 24 (undici 7) `Request` rejects any signal that is not Node's own
 * ("RequestInit: Expected signal to be an instance of AbortSignal"). React Router and
 * RTK thunks create signals from the global AbortController and pass them to `Request`/`fetch`,
 * so every navigation and every cancellable request failed in tests.
 */
export default {
  ...jsdom,
  name: 'jsdom-node-abort',
  async setup(global, options) {
    const { AbortController, AbortSignal } = global;
    const environment = await jsdom.setup(global, options);
    Object.assign(global, { AbortController, AbortSignal });
    return environment;
  },
};
