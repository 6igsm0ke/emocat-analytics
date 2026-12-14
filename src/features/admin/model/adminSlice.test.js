import { adminSlice, fetchClasses, fetchUsers, updateUser, usersQueryChanged } from './adminSlice';

const reduce = (state, action) => adminSlice.reducer(state, action);

const dana = {
  id: 'u-3',
  name: 'Dana Ospanova',
  email: 'dana.ospanova@emocat.dev',
  jobTitle: 'Mathematics teacher',
  role: 'teacher',
  active: true,
  lastActiveAt: '2026-12-14T09:00:00Z',
};

/** A state with Dana on the current page of users and leading class 7A. */
function loaded() {
  let state = reduce(undefined, fetchUsers.pending('req-1'));
  state = reduce(state, fetchUsers.fulfilled({ items: [dana], total: 1, page: 1, pageSize: 8 }, 'req-1'));
  state = reduce(
    state,
    fetchClasses.fulfilled(
      {
        classes: [{ id: 'c-7a', name: '7A', grade: 7, teacherId: 'u-3', students: 30 }],
        teachers: [{ id: 'u-3', name: 'Dana Ospanova' }],
      },
      'req-2',
    ),
  );
  return state;
}

describe('adminSlice', () => {
  it('starts a new search or role filter from page 1, but keeps the filters on a page change', () => {
    let state = reduce(undefined, usersQueryChanged({ page: 3 }));
    expect(state.users.page).toBe(3);

    state = reduce(state, usersQueryChanged({ query: 'dana' }));
    expect(state.users).toMatchObject({ query: 'dana', page: 1 });

    state = reduce(state, usersQueryChanged({ page: 2 }));
    state = reduce(state, usersQueryChanged({ role: 'psychologist' }));
    expect(state.users).toMatchObject({ query: 'dana', role: 'psychologist', page: 1 });

    // The same query again (e.g. the debounced field on mount) is not a change.
    state = reduce(state, usersQueryChanged({ page: 2 }));
    state = reduce(state, usersQueryChanged({ query: 'dana' }));
    expect(state.users.page).toBe(2);
  });

  it('ignores a late answer to a query that has been replaced', () => {
    let state = reduce(undefined, fetchUsers.pending('old'));
    state = reduce(state, fetchUsers.pending('new'));
    state = reduce(state, fetchUsers.fulfilled({ items: [dana], total: 1, page: 1, pageSize: 8 }, 'old'));
    expect(state.users.items).toEqual([]);
    expect(state.usersRequest.status).toBe('loading');
  });

  it('marks a row as pending while it is saved, then replaces it with the server copy', () => {
    const arg = { id: 'u-3', patch: { role: 'psychologist' } };
    let state = reduce(loaded(), updateUser.pending('req-3', arg));
    expect(state.pendingUserIds).toEqual(['u-3']);
    expect(state.users.items[0].role).toBe('teacher'); // pessimistic: nothing changes yet

    state = reduce(state, updateUser.fulfilled({ ...dana, role: 'psychologist' }, 'req-3', arg));
    expect(state.pendingUserIds).toEqual([]);
    expect(state.users.items[0].role).toBe('psychologist');
    // A psychologist cannot lead a class, as on the server.
    expect(state.teachers).toEqual([]);
    expect(state.classes[0].teacherId).toBeNull();
  });

  it('keeps the old row and reports the error when the server refuses the change', () => {
    const arg = { id: 'u-3', patch: { active: false } };
    const before = loaded();
    let state = reduce(before, updateUser.pending('req-3', arg));
    state = reduce(state, updateUser.rejected(null, 'req-3', arg, 'You cannot remove your own administrator rights.'));

    expect(state.users.items).toEqual(before.users.items);
    expect(state.classes).toEqual(before.classes);
    expect(state.pendingUserIds).toEqual([]);
    expect(state.mutationError).toBe('You cannot remove your own administrator rights.');
  });
});
