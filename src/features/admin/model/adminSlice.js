import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { initialAsyncState, toErrorMessage } from '@/shared/lib';
import { USERS_PAGE_SIZE } from './types';

/**
 * Services this feature needs; injected as the thunk `extra` argument by the composition root.
 *
 * @typedef {object} AdminDeps
 * @property {import('../api/adminApi').AdminApi} adminApi
 */

const initialState = {
  /** One page of users as the server returned it, plus the query that produced it. */
  users: { items: [], total: 0, page: 1, pageSize: USERS_PAGE_SIZE, query: '', role: 'all' },
  usersRequest: { ...initialAsyncState, requestId: null },
  classes: [],
  /** Active teachers, the only people who can lead a class. */
  teachers: [],
  classesRequest: initialAsyncState,
  /** Rows waiting for the server. Updates are pessimistic: a row changes only once the server agrees. */
  pendingUserIds: [],
  pendingClassIds: [],
  mutationError: null,
  invite: initialAsyncState,
};

const createAdminThunk = createAsyncThunk;

/** Loads the page described by the current query. A newer query aborts the request of the older one. */
export const fetchUsers = createAdminThunk('admin/fetchUsers', async (_, { extra, getState, signal, rejectWithValue }) => {
  const { query, role, page, pageSize } = getState().admin.users;
  try {
    return await extra.adminApi.listUsers({ query, role, page, pageSize }, signal);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const inviteUser = createAdminThunk('admin/inviteUser', async (input, { extra, rejectWithValue }) => {
  try {
    return await extra.adminApi.inviteUser(input);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

/** `patch` holds `role` and/or `active`. */
export const updateUser = createAdminThunk('admin/updateUser', async ({ id, patch }, { extra, rejectWithValue }) => {
  try {
    return await extra.adminApi.updateUser(id, patch);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const fetchClasses = createAdminThunk(
  'admin/fetchClasses',
  async (_, { extra, rejectWithValue }) => {
    try {
      return await extra.adminApi.listClasses();
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
  { condition: (_, { getState }) => getState().admin.classesRequest.status !== 'loading' },
);

export const assignTeacher = createAdminThunk(
  'admin/assignTeacher',
  async ({ classId, teacherId }, { extra, rejectWithValue }) => {
    try {
      return await extra.adminApi.assignTeacher(classId, teacherId);
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

/**
 * Keeps the loaded classes in step with a changed user, by the server's rule: only an active
 * teacher can lead a class, so a deactivated or re-assigned teacher leaves their classes.
 */
function syncTeacher(state, user) {
  if (state.classesRequest.status !== 'succeeded') return;
  const canLead = user.active && user.role === 'teacher';
  if (canLead) {
    const listed = state.teachers.find((t) => t.id === user.id);
    if (listed) listed.name = user.name;
    else {
      state.teachers.push({ id: user.id, name: user.name });
      state.teachers.sort((a, b) => a.name.localeCompare(b.name));
    }
    return;
  }
  state.teachers = state.teachers.filter((t) => t.id !== user.id);
  for (const cls of state.classes) if (cls.teacherId === user.id) cls.teacherId = null;
}

const without = (ids, id) => ids.filter((x) => x !== id);

export const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    /** A new search or role filter starts again from page 1; a page change keeps the filters. */
    usersQueryChanged(state, action) {
      const { query, role, page } = action.payload;
      const users = state.users;
      const filtersChanged = (query !== undefined && query !== users.query) || (role !== undefined && role !== users.role);
      if (query !== undefined) users.query = query;
      if (role !== undefined) users.role = role;
      users.page = filtersChanged ? 1 : (page ?? users.page);
    },
    adminErrorDismissed(state) {
      state.mutationError = null;
    },
    inviteReset(state) {
      state.invite = initialAsyncState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state, action) => {
        state.usersRequest = { status: 'loading', error: null, requestId: action.meta.requestId };
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        // Ignore a late answer to a query the user has already replaced.
        if (state.usersRequest.requestId !== action.meta.requestId) return;
        state.usersRequest.status = 'succeeded';
        state.users.items = action.payload.items;
        state.users.total = action.payload.total;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        if (action.meta.aborted || state.usersRequest.requestId !== action.meta.requestId) return;
        state.usersRequest.status = 'failed';
        state.usersRequest.error = action.payload ?? 'Could not load users.';
      })
      .addCase(inviteUser.pending, (state) => {
        state.invite = { status: 'loading', error: null };
      })
      .addCase(inviteUser.fulfilled, (state, action) => {
        state.invite = { status: 'succeeded', error: null };
        syncTeacher(state, action.payload);
      })
      .addCase(inviteUser.rejected, (state, action) => {
        state.invite = { status: 'failed', error: action.payload ?? 'Could not invite the user.' };
      })
      .addCase(updateUser.pending, (state, action) => {
        const { id } = action.meta.arg;
        if (!state.pendingUserIds.includes(id)) state.pendingUserIds.push(id);
        state.mutationError = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        const user = action.payload;
        state.pendingUserIds = without(state.pendingUserIds, user.id);
        const index = state.users.items.findIndex((u) => u.id === user.id);
        if (index !== -1) state.users.items[index] = user;
        syncTeacher(state, user);
      })
      .addCase(updateUser.rejected, (state, action) => {
        // Nothing to undo: the row was never changed, so the old values stay on screen.
        state.pendingUserIds = without(state.pendingUserIds, action.meta.arg.id);
        state.mutationError = action.payload ?? 'Could not update the user.';
      })
      .addCase(fetchClasses.pending, (state) => {
        state.classesRequest = { status: 'loading', error: null };
      })
      .addCase(fetchClasses.fulfilled, (state, action) => {
        state.classesRequest = { status: 'succeeded', error: null };
        state.classes = action.payload.classes;
        state.teachers = action.payload.teachers;
      })
      .addCase(fetchClasses.rejected, (state, action) => {
        state.classesRequest = { status: 'failed', error: action.payload ?? 'Could not load classes.' };
      })
      .addCase(assignTeacher.pending, (state, action) => {
        const { classId } = action.meta.arg;
        if (!state.pendingClassIds.includes(classId)) state.pendingClassIds.push(classId);
        state.mutationError = null;
      })
      .addCase(assignTeacher.fulfilled, (state, action) => {
        const cls = action.payload;
        state.pendingClassIds = without(state.pendingClassIds, cls.id);
        const index = state.classes.findIndex((c) => c.id === cls.id);
        if (index !== -1) state.classes[index] = cls;
      })
      .addCase(assignTeacher.rejected, (state, action) => {
        state.pendingClassIds = without(state.pendingClassIds, action.meta.arg.classId);
        state.mutationError = action.payload ?? 'Could not assign the teacher.';
      });
  },
  selectors: {
    selectUsersPage: (state) => state.users,
    selectUsersRequest: (state) => state.usersRequest,
    selectClasses: (state) => state.classes,
    selectTeachers: (state) => state.teachers,
    selectClassesRequest: (state) => state.classesRequest,
    selectPendingUserIds: (state) => state.pendingUserIds,
    selectPendingClassIds: (state) => state.pendingClassIds,
    selectAdminMutationError: (state) => state.mutationError,
    selectInviteState: (state) => state.invite,
  },
});

export const { usersQueryChanged, adminErrorDismissed, inviteReset } = adminSlice.actions;
export const {
  selectUsersPage,
  selectUsersRequest,
  selectClasses,
  selectTeachers,
  selectClassesRequest,
  selectPendingUserIds,
  selectPendingClassIds,
  selectAdminMutationError,
  selectInviteState,
} = adminSlice.selectors;

/** "9–13 of 13" and whether there is a page before or after this one. */
export const selectUsersRange = createSelector([selectUsersPage], ({ items, total, page, pageSize }) => {
  const first = (page - 1) * pageSize;
  return {
    from: items.length === 0 ? 0 : first + 1,
    to: first + items.length,
    total,
    hasPrevious: page > 1,
    hasNext: page * pageSize < total,
  };
});

/** Options of the "Teacher" select of a class: nobody, or one of the active teachers. */
export const selectTeacherOptions = createSelector([selectTeachers], (teachers) => [
  { value: '', label: 'Unassigned' },
  ...teachers.map((t) => ({ value: t.id, label: t.name })),
]);

export const selectPendingUserIdSet = createSelector([selectPendingUserIds], (ids) => new Set(ids));
export const selectPendingClassIdSet = createSelector([selectPendingClassIds], (ids) => new Set(ids));

export const selectUnassignedClassCount = createSelector(
  [selectClasses],
  (classes) => classes.filter((c) => c.teacherId === null).length,
);
