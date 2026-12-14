import { sessionExpired } from '@/features/auth';
import { createAppServices } from './services';
import { createAppStore } from './store';

/** Composition root: builds the services, then the store that receives them. */
export function createApp(options) {
  const { apiBaseUrl, tokenStorage, clock, logger, fetchFn, preloadedSettings, ...listenerOptions } = options;
  // The HTTP client needs to report 401s to the store, which does not exist yet: bind it late.
  let store = null;
  const services = createAppServices({
    apiBaseUrl,
    tokenStorage,
    clock,
    logger,
    fetchFn,
    onUnauthorized: () => {
      if (store?.getState().auth.session === 'authenticated') store.dispatch(sessionExpired());
    },
  });
  store = createAppStore({ services, preloadedSettings, ...listenerOptions });
  return { store, services };
}
