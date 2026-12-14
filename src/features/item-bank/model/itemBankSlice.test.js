import { configureStore } from '@reduxjs/toolkit';
import { fetchItems, filtersChanged, itemBankSlice, selectBoardColumns, updateItemStatus } from './itemBankSlice';

const item = (overrides = {}) => ({
  id: 'i1',
  subjectId: 's1',
  stem: 'Solve 3x + 7 = 22',
  topic: 'Linear equations',
  status: 'pilot',
  irt: { a: 1.2, b: -1.0, c: 0.2 },
  responses: 230,
  author: 'Dana',
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
  ...overrides,
});

function deferred() {
  let resolve;
  const promise = new Promise((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

/** A store containing only this feature, with a fake API injected through `extraArgument`. */
function setup(api) {
  const itemBankApi = {
    listSubjects: vi.fn(),
    listItems: vi.fn(),
    createItem: vi.fn(),
    updateItemStatus: vi.fn(),
    deleteItem: vi.fn(),
    ...api,
  };
  return configureStore({
    reducer: { itemBank: itemBankSlice.reducer },
    middleware: (gdm) => gdm({ thunk: { extraArgument: { itemBankApi } } }),
  });
}

describe('item bank slice', () => {
  it('moves an item optimistically and keeps the server version on success', async () => {
    const response = deferred();
    const store = setup({ listItems: vi.fn().mockResolvedValue([item()]), updateItemStatus: () => response.promise });
    await store.dispatch(fetchItems('s1'));

    const move = store.dispatch(updateItemStatus({ itemId: 'i1', status: 'active' }));
    // Before the server answers, the card is already in its new column.
    expect(store.getState().itemBank.items.entities.i1.status).toBe('active');
    expect(store.getState().itemBank.pendingMoves).toEqual({ i1: 'pilot' });

    response.resolve(item({ status: 'active', updatedAt: '2026-12-14T10:00:00Z' }));
    const result = await move;
    expect(result.payload).toMatchObject({ from: 'pilot' });
    expect(store.getState().itemBank.items.entities.i1.updatedAt).toBe('2026-12-14T10:00:00Z');
    expect(store.getState().itemBank.pendingMoves).toEqual({});
  });

  it('rolls the item back and keeps the server message when the move is rejected', async () => {
    const store = setup({
      listItems: vi.fn().mockResolvedValue([item({ responses: 90 })]),
      updateItemStatus: vi.fn().mockRejectedValue(new Error('At least 200 responses are needed.')),
    });
    await store.dispatch(fetchItems('s1'));
    await store.dispatch(updateItemStatus({ itemId: 'i1', status: 'active' }));

    const state = store.getState().itemBank;
    expect(state.items.entities.i1.status).toBe('pilot');
    expect(state.mutationError).toBe('At least 200 responses are needed. The change was undone.');
  });

  it('ignores a late response for a subject the user already left', async () => {
    const slow = deferred();
    const listItems = vi.fn((subjectId) =>
      subjectId === 's1' ? slow.promise : Promise.resolve([item({ id: 'i9', subjectId: 's2' })]),
    );
    const store = setup({ listItems });

    const first = store.dispatch(fetchItems('s1'));
    await store.dispatch(fetchItems('s2'));
    slow.resolve([item()]);
    await first;

    expect(store.getState().itemBank.items.ids).toEqual(['i9']);
  });

  it('groups items by status and filters by difficulty band and text', async () => {
    const store = setup({
      listItems: vi
        .fn()
        .mockResolvedValue([
          item({ id: 'easy', irt: { a: 1, b: -1.2, c: 0 }, status: 'active' }),
          item({ id: 'hard', stem: 'Simplify (2x²)³', topic: 'Algebra', irt: { a: 1, b: 1.3, c: 0 }, status: 'active' }),
          item({ id: 'draft', irt: { a: 1, b: 0, c: 0.25 }, status: 'draft' }),
        ]),
    });
    await store.dispatch(fetchItems('s1'));

    expect(selectBoardColumns(store.getState()).active.map((i) => i.id)).toEqual(['easy', 'hard']); // sorted by b
    store.dispatch(filtersChanged({ difficulty: 'hard' }));
    expect(selectBoardColumns(store.getState()).active.map((i) => i.id)).toEqual(['hard']);
    expect(selectBoardColumns(store.getState()).draft).toEqual([]);
    store.dispatch(filtersChanged({ difficulty: 'all', search: 'algebra' }));
    expect(selectBoardColumns(store.getState()).active.map((i) => i.id)).toEqual(['hard']);
  });
});
