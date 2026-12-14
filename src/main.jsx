import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App, createApp, createAppRouter, loadSettings, saveSettings } from '@/app';
import { restoreSession } from '@/features/auth';
import { createSessionTokenStorage } from '@/shared/api';
import { env } from '@/shared/config/env';
import '@/shared/ui/theme.css';

async function startMockApi() {
  const [{ worker }, { setMockConfig }] = await Promise.all([import('./mocks/browser'), import('./mocks/config')]);
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true });
  return setMockConfig;
}

async function bootstrap() {
  const settings = loadSettings();
  const setMockConfig = env.useMocks ? await startMockApi() : undefined;
  setMockConfig?.(settings.mockApi);

  const { store, services } = createApp({
    apiBaseUrl: env.apiBaseUrl,
    tokenStorage: createSessionTokenStorage(),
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
