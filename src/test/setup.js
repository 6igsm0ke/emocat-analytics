import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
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
