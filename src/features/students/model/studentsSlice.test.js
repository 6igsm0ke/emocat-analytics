import { fetchStudent, fetchStudents, studentsSlice } from './studentsSlice';

const run = (...actions) => actions.reduce(studentsSlice.reducer, undefined);
const page = (name) => ({ items: [{ name }], total: 1, classes: [] });

describe('studentsSlice', () => {
  it('keeps the answer to the last query when an older answer arrives after it', () => {
    const { list } = run(
      fetchStudents.pending('1', 'q=a'),
      fetchStudents.pending('2', 'q=ai'),
      fetchStudents.fulfilled(page('new'), '2', 'q=ai'),
      fetchStudents.fulfilled(page('old'), '1', 'q=a'),
    );
    expect(list).toMatchObject({ status: 'succeeded', arg: 'q=ai', data: page('new') });
  });

  it('ignores the failure of an older query', () => {
    const { list } = run(
      fetchStudents.pending('1', 'q=a'),
      fetchStudents.pending('2', 'q=ai'),
      fetchStudents.rejected(null, '1', 'q=a', { message: 'Server error', code: 500 }),
    );
    expect(list).toMatchObject({ status: 'loading', error: null });
  });

  it('never shows one student under the address of another', () => {
    const { profile } = run(
      fetchStudent.pending('1', 'st-1'),
      fetchStudent.fulfilled({ name: 'Aida' }, '1', 'st-1'),
      fetchStudent.pending('2', 'st-2'),
    );
    expect(profile).toMatchObject({ status: 'loading', arg: 'st-2', data: null });
  });
});
