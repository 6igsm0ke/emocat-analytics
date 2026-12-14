import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { setMockConfig } from '@/mocks/config';
import { resetMockDb } from '@/mocks/handlers';
import { server } from '@/mocks/server';

// Recharts' ResponsiveContainer relies on ResizeObserver, which jsdom does not implement.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub;

// Pages are lazy-loaded. The first import of a page (and of Recharts) in a test file is
// transformed on the fly and can take longer than the default 1 s of findBy*/waitFor.
configure({ asyncUtilTimeout: 5000 });

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
beforeEach(() => {
  setMockConfig({ latencyMs: 0, failureRate: 0 });
  resetMockDb(new Date());
});
afterEach(() => {
  server.resetHandlers();
  cleanup();
  sessionStorage.clear();
  localStorage.clear();
});
afterAll(() => server.close());
