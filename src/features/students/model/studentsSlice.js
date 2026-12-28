import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ApiError } from '@/shared/api';
import { toErrorMessage } from '@/shared/lib';

/**
 * @typedef {object} StudentsDeps
 * @property {import('../api/studentsApi').StudentsApi} studentsApi
 */

/** A thunk that passes on the abort signal and keeps the HTTP status, so "forbidden" can look unlike "failed". */
const createRequest = (name, call) =>
  createAsyncThunk(`students/${name}`, async (arg, { extra, signal, rejectWithValue }) => {
    try {
      return await call(extra.studentsApi, arg, signal);
    } catch (error) {
      return rejectWithValue({ message: toErrorMessage(error), code: error instanceof ApiError ? error.status : 0 });
    }
  });

/** The argument is the API's query string. */
export const fetchStudents = createRequest('search', (api, query, signal) => api.search(query, signal));
export const fetchStudent = createRequest('get', (api, id, signal) => api.get(id, signal));
export const fetchWellbeing = createRequest('wellbeing', (api, id, signal) => api.wellbeing(id, signal));

/** `arg` says what `data` belongs to; `requestId` names the only request whose answer still counts. */
const idle = { status: 'idle', error: null, code: null, requestId: null, arg: null, data: null };

/**
 * The latest request wins. Its predecessor is aborted by the page, but an answer that is already on its way back
 * cannot be recalled, so the reducer also ignores every request except the last one started.
 */
function track(builder, thunk, key, { keepData }) {
  const isLatest = (state, action) => state[key].requestId === action.meta.requestId;
  builder
    .addCase(thunk.pending, (state, { meta }) => {
      const keep = keepData || state[key].arg === meta.arg;
      state[key] = { ...idle, status: 'loading', requestId: meta.requestId, arg: meta.arg, data: keep ? state[key].data : null };
    })
    .addCase(thunk.fulfilled, (state, action) => {
      if (!isLatest(state, action)) return;
      state[key].status = 'succeeded';
      state[key].data = action.payload;
    })
    .addCase(thunk.rejected, (state, action) => {
      if (action.meta.aborted || !isLatest(state, action)) return;
      state[key].status = 'failed';
      state[key].error = action.payload?.message ?? 'Something went wrong.';
      state[key].code = action.payload?.code ?? 0;
    });
}

export const studentsSlice = createSlice({
  name: 'students',
  initialState: { list: idle, profile: idle, wellbeing: idle },
  reducers: {},
  extraReducers: (builder) => {
    // The old list stays on screen, dimmed, while the next one loads. One student's data never shows under another's name.
    track(builder, fetchStudents, 'list', { keepData: true });
    track(builder, fetchStudent, 'profile', { keepData: false });
    track(builder, fetchWellbeing, 'wellbeing', { keepData: false });
  },
  selectors: {
    selectList: (state) => state.list,
    selectProfile: (state) => state.profile,
    selectWellbeing: (state) => state.wellbeing,
  },
});

export const { selectList, selectProfile, selectWellbeing } = studentsSlice.selectors;
