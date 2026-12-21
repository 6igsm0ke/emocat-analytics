import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App, createApp, createAppRouter, loadSettings, preloadPage, saveSettings } from '@/app';
import { restoreSession } from '@/features/auth';
import { createSessionTokenStorage } from '@/shared/api';
import { env } from '@/shared/config/env';
import '@/shared/ui/theme.css';

async function startMockApi() {
  const [{ worker }, { setMockConfig }] = await Promise.all([import('./mocks/browser'), import('./mocks/config')]);
  const options = { onUnhandledRequest: 'bypass', quiet: true };
  await worker.start(options);

  // The MSW worker keeps the tabs it mocks for in memory only. While a tab is in the background,
  // Chrome throttles its keep-alive timer and may stop the idle worker, which then forgets the tab:
  // API calls go to the dev server and fail with a bare 404. Re-activate mocking on the tab's return.
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'hidden') {
      hiddenAt = Date.now();
    } else if (Date.now() - hiddenAt > 10_000) {
      worker.stop();
      await worker.start(options);
    }
  });
  return setMockConfig;
}

async function bootstrap() {
  const tokenStorage = createSessionTokenStorage();
  preloadPage(window.location.pathname, { signedIn: tokenStorage.get() !== null });

  const settings = loadSettings();
  const setMockConfig = env.useMocks ? await startMockApi() : undefined;
  setMockConfig?.(settings.mockApi);

  const { store, services } = createApp({
    apiBaseUrl: env.apiBaseUrl,
    tokenStorage,
    preloadedSettings: settings,
    persistSettings: saveSettings,
    onMockApiChange: setMockConfig,
  });
  store.dispatch(restoreSession());

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App store={store} services={services} router={createAppRouter()} />
    </StrictMode>,
  );
}

void bootstrap();
