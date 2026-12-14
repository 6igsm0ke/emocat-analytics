import { createAsyncThunk, createEntityAdapter, createSelector, createSlice } from '@reduxjs/toolkit';
import { initialAsyncState, toErrorMessage } from '@/shared/lib';

/**
 * @typedef {object} NotificationsDeps
 * @property {import('../api/notificationsApi').NotificationsApi} notificationsApi
 */

const adapter = createEntityAdapter({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
});

const initialState = { items: adapter.getInitialState(), request: initialAsyncState };

const createNotificationsThunk = createAsyncThunk;

export const fetchNotifications = createNotificationsThunk(
  'notifications/fetch',
  async (_, { extra, rejectWithValue }) => {
    try {
      return await extra.notificationsApi.list();
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
  { condition: (_, { getState }) => getState().notifications.request.status !== 'loading' },
);

export const markNotificationRead = createNotificationsThunk('notifications/markRead', async (id, { extra, rejectWithValue }) => {
  if (id.startsWith('local-')) return null; // client-only notification: nothing to tell the server
  try {
    return await extra.notificationsApi.markRead(id);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const markAllNotificationsRead = createNotificationsThunk(
  'notifications/markAllRead',
  async (_, { extra, rejectWithValue }) => {
    try {
      await extra.notificationsApi.markAllRead();
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    /**
     * Adds a notification raised inside the client (e.g. after another feature's action).
     * The `prepare` callback keeps the reducer pure: id and timestamp are created outside it.
     */
    notificationPushed: {
      reducer(state, action) {
        adapter.addOne(state.items, action.payload);
      },
      prepare(input) {
        const createdAt = (input.now ?? new Date()).toISOString();
        return {
          payload: {
            id: `local-${createdAt}-${Math.random().toString(36).slice(2, 8)}`,
            title: input.title,
            message: input.message,
            kind: input.kind ?? 'info',
            createdAt,
            read: false,
          },
        };
      },
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.request = { status: 'loading', error: null };
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.request = { status: 'succeeded', error: null };
        // Keep client-side notifications that the server does not know about.
        const local = adapter
          .getSelectors()
          .selectAll(state.items)
          .filter((n) => n.id.startsWith('local-'));
        adapter.setAll(state.items, [...action.payload, ...local]);
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.request = { status: 'failed', error: action.payload ?? 'Could not load notifications.' };
      })
      // Optimistic read flags: a failed request simply leaves the next fetch to correct them.
      .addCase(markNotificationRead.pending, (state, action) => {
        adapter.updateOne(state.items, { id: action.meta.arg, changes: { read: true } });
      })
      .addCase(markAllNotificationsRead.pending, (state) => {
        adapter.updateMany(
          state.items,
          state.items.ids.map((id) => ({ id, changes: { read: true } })),
        );
      });
  },
  selectors: {
    selectNotificationsRequest: (state) => state.request,
  },
});

export const { notificationPushed } = notificationsSlice.actions;
export const { selectNotificationsRequest } = notificationsSlice.selectors;

const itemSelectors = adapter.getSelectors((state) => state.notifications.items);
export const selectAllNotifications = itemSelectors.selectAll;
export const selectUnreadCount = createSelector([selectAllNotifications], (items) => items.filter((n) => !n.read).length);
