import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { initialAsyncState, toErrorMessage } from '@/shared/lib';

/**
 * @typedef {object} ResponseLogDeps
 * @property {import('../api/responseLogApi').ResponseLogApi} responseLogApi
 */

const initialState = { responses: [], request: initialAsyncState };

export const fetchResponses = createAsyncThunk('responseLog/fetchResponses', async (_, { extra, signal, rejectWithValue }) => {
  try {
    return await extra.responseLogApi.listResponses(signal);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const responseLogSlice = createSlice({
  name: 'responseLog',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchResponses.pending, (state) => {
        state.request = { status: 'loading', error: null };
      })
      .addCase(fetchResponses.fulfilled, (state, action) => {
        state.request = { status: 'succeeded', error: null };
        state.responses = action.payload;
      })
      .addCase(fetchResponses.rejected, (state, action) => {
        state.request = action.meta.aborted
          ? initialAsyncState
          : { status: 'failed', error: action.payload ?? 'Could not load the response log.' };
      });
  },
  selectors: {
    selectResponses: (state) => state.responses,
    selectResponsesRequest: (state) => state.request,
  },
});

export const { selectResponses, selectResponsesRequest } = responseLogSlice.selectors;
