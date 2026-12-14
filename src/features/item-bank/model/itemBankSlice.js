import { createAsyncThunk, createEntityAdapter, createSelector, createSlice } from '@reduxjs/toolkit';
import { initialAsyncState, toErrorMessage } from '@/shared/lib';
import { difficultyBand } from './irt';

/**
 * Services this feature needs; injected as the thunk `extra` argument by the composition root.
 *
 * @typedef {object} ItemBankDeps
 * @property {import('../api/itemBankApi').ItemBankApi} itemBankApi
 */

const itemsAdapter = createEntityAdapter({
  sortComparer: (a, b) => a.irt.b - b.irt.b || a.stem.localeCompare(b.stem),
});

const initialState = {
  subjects: [],
  subjectsRequest: initialAsyncState,
  items: itemsAdapter.getInitialState(),
  itemsRequest: { ...initialAsyncState, subjectId: null },
  pendingMoves: {},
  mutationError: null,
  filters: { search: '', difficulty: 'all' },
  selectedItemId: null,
};

const createItemBankThunk = createAsyncThunk;

export const fetchSubjects = createItemBankThunk(
  'itemBank/fetchSubjects',
  async (_, { extra, rejectWithValue }) => {
    try {
      return await extra.itemBankApi.listSubjects();
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
  // Do not start a second identical request while one is in flight.
  { condition: (_, { getState }) => getState().itemBank.subjectsRequest.status !== 'loading' },
);

export const fetchItems = createItemBankThunk('itemBank/fetchItems', async (subjectId, { extra, signal, rejectWithValue }) => {
  try {
    return await extra.itemBankApi.listItems(subjectId, signal);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const createItem = createItemBankThunk('itemBank/createItem', async (input, { extra, rejectWithValue }) => {
  try {
    return await extra.itemBankApi.createItem(input);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

/** Optimistic: the card moves at once and is rolled back if the server rejects the change. */
export const updateItemStatus = createItemBankThunk(
  'itemBank/updateItemStatus',
  async ({ itemId, status }, { extra, getState, rejectWithValue }) => {
    // `pending` has already run, so the original status is stored in pendingMoves.
    const from = getState().itemBank.pendingMoves[itemId];
    try {
      const item = await extra.itemBankApi.updateItemStatus(itemId, status);
      return { item, from };
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const deleteItem = createItemBankThunk('itemBank/deleteItem', async (itemId, { extra, rejectWithValue }) => {
  try {
    await extra.itemBankApi.deleteItem(itemId);
    return itemId;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const itemBankSlice = createSlice({
  name: 'itemBank',
  initialState,
  reducers: {
    filtersChanged(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    itemSelected(state, action) {
      state.selectedItemId = action.payload;
    },
    mutationErrorDismissed(state) {
      state.mutationError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubjects.pending, (state) => {
        state.subjectsRequest = { status: 'loading', error: null };
      })
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.subjectsRequest = { status: 'succeeded', error: null };
        state.subjects = action.payload;
      })
      .addCase(fetchSubjects.rejected, (state, action) => {
        state.subjectsRequest = { status: 'failed', error: action.payload ?? 'Could not load subjects.' };
      })
      .addCase(fetchItems.pending, (state, action) => {
        const switching = state.itemsRequest.subjectId !== action.meta.arg;
        state.itemsRequest = { status: 'loading', error: null, subjectId: action.meta.arg };
        if (switching) {
          itemsAdapter.removeAll(state.items);
          state.selectedItemId = null;
        }
      })
      .addCase(fetchItems.fulfilled, (state, action) => {
        // Ignore a late response for a subject the user has already left.
        if (state.itemsRequest.subjectId !== action.meta.arg) return;
        state.itemsRequest.status = 'succeeded';
        itemsAdapter.setAll(state.items, action.payload);
      })
      .addCase(fetchItems.rejected, (state, action) => {
        if (action.meta.aborted || state.itemsRequest.subjectId !== action.meta.arg) return;
        state.itemsRequest.status = 'failed';
        state.itemsRequest.error = action.payload ?? 'Could not load items.';
      })
      .addCase(createItem.pending, (state) => {
        state.mutationError = null;
      })
      .addCase(createItem.fulfilled, (state, action) => {
        if (action.payload.subjectId === state.itemsRequest.subjectId) itemsAdapter.addOne(state.items, action.payload);
      })
      .addCase(createItem.rejected, (state, action) => {
        state.mutationError = action.payload ?? 'Could not create the item.';
      })
      .addCase(updateItemStatus.pending, (state, action) => {
        const { itemId, status } = action.meta.arg;
        const item = state.items.entities[itemId];
        if (!item) return;
        state.pendingMoves[itemId] = state.pendingMoves[itemId] ?? item.status;
        item.status = status;
        state.mutationError = null;
      })
      .addCase(updateItemStatus.fulfilled, (state, action) => {
        const { item } = action.payload;
        delete state.pendingMoves[item.id];
        itemsAdapter.upsertOne(state.items, item);
      })
      .addCase(updateItemStatus.rejected, (state, action) => {
        const { itemId } = action.meta.arg;
        const previous = state.pendingMoves[itemId];
        const item = state.items.entities[itemId];
        if (item && previous) item.status = previous;
        delete state.pendingMoves[itemId];
        state.mutationError = `${action.payload ?? 'The item could not be moved.'} The change was undone.`;
      })
      .addCase(deleteItem.fulfilled, (state, action) => {
        itemsAdapter.removeOne(state.items, action.payload);
        if (state.selectedItemId === action.payload) state.selectedItemId = null;
      })
      .addCase(deleteItem.rejected, (state, action) => {
        state.mutationError = action.payload ?? 'Could not delete the item.';
      });
  },
  selectors: {
    selectSubjects: (state) => state.subjects,
    selectSubjectsRequest: (state) => state.subjectsRequest,
    selectItemsRequest: (state) => state.itemsRequest,
    selectItemFilters: (state) => state.filters,
    selectMutationError: (state) => state.mutationError,
    selectPendingMoves: (state) => state.pendingMoves,
    selectSelectedItem: (state) => (state.selectedItemId ? (state.items.entities[state.selectedItemId] ?? null) : null),
  },
});

export const { filtersChanged, itemSelected, mutationErrorDismissed } = itemBankSlice.actions;
export const {
  selectSubjects,
  selectSubjectsRequest,
  selectItemsRequest,
  selectItemFilters,
  selectMutationError,
  selectPendingMoves,
  selectSelectedItem,
} = itemBankSlice.selectors;

const itemSelectors = itemsAdapter.getSelectors((state) => state.itemBank.items);
export const selectAllItems = itemSelectors.selectAll;

/** Memoised: the board re-renders only when items or filters actually change. */
export const selectBoardColumns = createSelector([selectAllItems, selectItemFilters], (items, filters) => {
  const query = filters.search.trim().toLowerCase();
  const visible = items.filter(
    (item) =>
      (filters.difficulty === 'all' || difficultyBand(item.irt.b) === filters.difficulty) &&
      (query === '' || item.stem.toLowerCase().includes(query) || item.topic.toLowerCase().includes(query)),
  );
  const columns = { draft: [], pilot: [], active: [], retired: [] };
  for (const item of visible) columns[item.status].push(item);
  return columns;
});
