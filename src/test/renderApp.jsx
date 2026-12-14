import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App, createApp, createTestRouter } from '@/app';
import { restoreSession } from '@/features/auth';
import { createMemoryTokenStorage } from '@/shared/api';

export const TEST_API = 'http://localhost/api';
export const silentLogger = { info: () => {}, error: () => {} };

/** Renders the real application (real store, real features) against the MSW mock API. */
export function renderApp(path, { authenticated = true, userId = 'u-1' } = {}) {
  const tokenStorage = createMemoryTokenStorage(authenticated ? `mock-token-${userId}` : null);
  const { store, services } = createApp({ apiBaseUrl: TEST_API, tokenStorage, logger: silentLogger });
  store.dispatch(restoreSession());
  const router = createTestRouter(path);
  const user = userEvent.setup();
  const view = render(<App store={store} services={services} router={router} />);
  return { ...view, store, services, router, user, tokenStorage };
}
