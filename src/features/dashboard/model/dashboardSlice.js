import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { initialAsyncState, toErrorMessage } from '@/shared/lib';

/**
 * @typedef {object} DashboardDeps
 * @property {import('../api/analyticsApi').AnalyticsApi} analyticsApi
 */

const initialState = { summary: null, request: initialAsyncState, stale: false };

const createDashboardThunk = createAsyncThunk;

export const fetchSummary = createDashboardThunk(
  'dashboard/fetchSummary',
  async (_, { extra, signal, rejectWithValue }) => {
    try {
      return await extra.analyticsApi.getSummary(signal);
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
  { condition: (_, { getState }) => getState().dashboard.request.status !== 'loading' },
);

export const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    /** Public signal: "the numbers behind the dashboard have changed". */
    analyticsInvalidated(state) {
      state.stale = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSummary.pending, (state) => {
        state.request = { status: 'loading', error: null };
      })
      .addCase(fetchSummary.fulfilled, (state, action) => {
        state.request = { status: 'succeeded', error: null };
        state.summary = action.payload;
        state.stale = false;
      })
      .addCase(fetchSummary.rejected, (state, action) => {
        if (action.meta.aborted) {
          state.request = state.summary ? { status: 'succeeded', error: null } : initialAsyncState;
          return;
        }
        state.request = { status: 'failed', error: action.payload ?? 'Could not load analytics.' };
        // The refresh was tried. Keeping `stale` would make the page reload at once, again and again,
        // for as long as the API fails; the error's "Try again" button is the way to retry.
        state.stale = false;
      });
  },
  selectors: {
    selectSummary: (state) => state.summary,
    selectDashboardRequest: (state) => state.request,
    selectIsStale: (state) => state.stale,
  },
});

export const { analyticsInvalidated } = dashboardSlice.actions;
export const { selectSummary, selectDashboardRequest, selectIsStale } = dashboardSlice.selectors;
