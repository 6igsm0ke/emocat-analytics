import { updateItemStatus } from '@/features/item-bank';
import { createMemoryTokenStorage } from '@/shared/api';
import { createAppStore } from './store';

const activatedItem = {
  id: 'i1',
  subjectId: 's1',
  stem: 'Solve 3x + 7 = 22',
  topic: 'Linear equations',
  status: 'active',
  irt: { a: 1.2, b: -1, c: 0.2 },
  responses: 230,
  author: 'Dana',
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-14T10:00:00Z',
};

/** Every service is a fake: the point of DI is that the store does not care. */
function fakeServices() {
  return {
    tokenStorage: createMemoryTokenStorage(),
    authApi: {},
    analyticsApi: {},
    notificationsApi: {},
    itemBankApi: { updateItemStatus: vi.fn().mockResolvedValue(activatedItem) },
    clock: { now: () => new Date('2026-12-14T10:00:00Z') },
    logger: { info: () => {}, error: () => {} },
  };
}

describe('cross-feature listeners', () => {
  it('an item status change marks analytics stale and raises a notification', async () => {
    const store = createAppStore({ services: fakeServices() });

    await store.dispatch(updateItemStatus({ itemId: 'i1', status: 'active' }));

    const state = store.getState();
    expect(state.dashboard.stale).toBe(true);
    const notifications = Object.values(state.notifications.items.entities);
    expect(notifications).toHaveLength(1);
    expect(notifications[0]).toMatchObject({
      title: 'Item activated',
      kind: 'success',
      createdAt: '2026-12-14T10:00:00.000Z',
      read: false,
    });
  });

  it('respects the "item bank updates" setting', async () => {
    const store = createAppStore({
      services: fakeServices(),
      preloadedSettings: {
        theme: 'light',
        notifyOnItemChanges: false,
        pollIntervalSec: 0,
        mockApi: { latencyMs: 0, failureRate: 0 },
      },
    });
    await store.dispatch(updateItemStatus({ itemId: 'i1', status: 'active' }));
    expect(store.getState().notifications.items.ids).toHaveLength(0);
    expect(store.getState().dashboard.stale).toBe(true);
  });

  it('persists settings only when they change', () => {
    const persistSettings = vi.fn();
    const store = createAppStore({ services: fakeServices(), persistSettings });
    store.dispatch({ type: 'dashboard/analyticsInvalidated' });
    expect(persistSettings).not.toHaveBeenCalled();
    store.dispatch({ type: 'settings/themeChanged', payload: 'dark' });
    expect(persistSettings).toHaveBeenCalledWith(expect.objectContaining({ theme: 'dark' }));
  });
});
