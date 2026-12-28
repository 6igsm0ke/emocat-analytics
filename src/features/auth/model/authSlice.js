import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ApiError } from '@/shared/api';
import { initialAsyncState, toErrorMessage } from '@/shared/lib';
import { permissionsOf } from './permissions';

/**
 * Services this feature needs; injected as the thunk `extra` argument by the composition root.
 *
 * @typedef {object} AuthDeps
 * @property {import('../api/authApi').AuthApi} authApi
 * @property {import('@/shared/api/tokenStorage').TokenStorage} tokenStorage
 */

const initialState = {
  user: null,
  session: 'unknown',
  login: initialAsyncState,
  profileUpdate: initialAsyncState,
};

const createAuthThunk = createAsyncThunk;

/** On start-up: if a token is stored, ask the server who we are. */
export const restoreSession = createAuthThunk('auth/restoreSession', async (_, { extra, rejectWithValue }) => {
  if (!extra.tokenStorage.get()) return null;
  try {
    return await extra.authApi.me();
  } catch (error) {
    // Only a 401 proves the token is invalid; after a network or server error a reload can still succeed.
    if (error instanceof ApiError && error.isUnauthorized) extra.tokenStorage.clear();
    return rejectWithValue(toErrorMessage(error));
  }
});

export const login = createAuthThunk('auth/login', async (credentials, { extra, rejectWithValue }) => {
  try {
    const session = await extra.authApi.login(credentials);
    extra.tokenStorage.set(session.token);
    return session.user;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const logout = createAuthThunk('auth/logout', async (_, { extra }) => {
  try {
    await extra.authApi.logout();
  } finally {
    extra.tokenStorage.clear();
  }
});

export const updateProfile = createAuthThunk('auth/updateProfile', async (update, { extra, rejectWithValue }) => {
  try {
    return await extra.authApi.updateProfile(update);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /** Dispatched by the composition root when any request returns HTTP 401. */
    sessionExpired(state) {
      state.user = null;
      state.session = 'anonymous';
    },
    loginErrorCleared(state) {
      state.login = initialAsyncState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.session = action.payload ? 'authenticated' : 'anonymous';
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null;
        state.session = 'anonymous';
      })
      .addCase(login.pending, (state) => {
        state.login = { status: 'loading', error: null };
      })
      .addCase(login.fulfilled, (state, action) => {
        state.login = { status: 'succeeded', error: null };
        state.user = action.payload;
        state.session = 'authenticated';
      })
      .addCase(login.rejected, (state, action) => {
        state.login = { status: 'failed', error: action.payload ?? 'Login failed.' };
      })
      .addCase(logout.fulfilled, () => ({ ...initialState, session: 'anonymous' }))
      .addCase(logout.rejected, () => ({ ...initialState, session: 'anonymous' }))
      .addCase(updateProfile.pending, (state) => {
        state.profileUpdate = { status: 'loading', error: null };
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profileUpdate = { status: 'succeeded', error: null };
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.profileUpdate = { status: 'failed', error: action.payload ?? 'Could not save the profile.' };
      });
  },
  selectors: {
    selectCurrentUser: (state) => state.user,
    selectSessionStatus: (state) => state.session,
    selectLoginState: (state) => state.login,
    selectProfileUpdateState: (state) => state.profileUpdate,
    selectPermissions: (state) => permissionsOf(state.user?.role),
  },
});

export const { sessionExpired, loginErrorCleared } = authSlice.actions;
export const { selectCurrentUser, selectSessionStatus, selectLoginState, selectProfileUpdateState, selectPermissions } =
  authSlice.selectors;
