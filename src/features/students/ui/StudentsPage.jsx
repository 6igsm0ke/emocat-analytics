import { Suspense, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useOutlet } from 'react-router-dom';
import { useDocumentTitle } from '@/shared/hooks';
import { useAppDispatch } from '@/shared/lib';
import { AsyncView, Button, EmptyState, PageHeader, SelectField, Spinner, TextField } from '@/shared/ui';
import { toApiQuery } from '../model/studentsQuery';
import { fetchStudents, selectList } from '../model/studentsSlice';
import { LEVELS, PAGE_SIZE, SORTS } from '../model/types';
import { StudentList } from './StudentList';
import styles from './students.module.css';
import { useDebouncedInput } from './useDebouncedInput';
import { useStudentsQuery } from './useStudentsQuery';

/** Layout route of /students: the searchable list stays mounted while the student beside it changes. */
export default function StudentsPage() {
  useDocumentTitle('Students');
  const dispatch = useAppDispatch();
  const list = useSelector(selectList);
  const student = useOutlet();
  const [query, change] = useStudentsQuery();
  const [search, setSearch] = useDebouncedInput(query.q, (q) => change({ q }, { replace: true }));

  // address → request → store. A string, so opening a student, which leaves the filters alone, asks for nothing.
  const apiQuery = toApiQuery(query);
  const load = useCallback(() => dispatch(fetchStudents(apiQuery)), [dispatch, apiQuery]);
  useEffect(() => {
    const request = load();
    return () => request.abort();
  }, [load]);

  const { items = [], total = 0, classes = [] } = list.data ?? {};
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const refreshing = list.status === 'loading' && list.data !== null;

  return (
    <>
      <PageHeader eyebrow="People" title="Students" subtitle="Find a student and follow their results from test to test." />
      <div className={styles.filters} role="search" aria-label="Students">
        <TextField
          label="Search students"
          type="search"
          placeholder="Name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SelectField
          label="Class"
          value={query.class}
          onChange={(e) => change({ class: e.target.value })}
          options={[{ value: '', label: 'All classes' }, ...classes.map((c) => ({ value: c.id, label: c.name }))]}
        />
        <SelectField
          label="Level"
          value={query.level}
          onChange={(e) => change({ level: e.target.value })}
          options={[{ value: '', label: 'All levels' }, ...LEVELS]}
        />
        <SelectField label="Sort by" value={query.sort} onChange={(e) => change({ sort: e.target.value })} options={SORTS} />
      </div>
      <div className={styles.columns}>
        <section aria-label="Results" aria-busy={refreshing || undefined}>
          <AsyncView
            status={list.status}
            error={list.error}
            onRetry={load}
            loadingLabel="Loading students…"
            hasData={list.data !== null}
          >
            {total === 0 ? (
              <EmptyState title="No students found" mascot="think">
                {classes.length === 0 ? 'You do not lead a class yet.' : 'Try another name or fewer filters.'}
              </EmptyState>
            ) : (
              <div className={refreshing ? styles.refreshing : undefined}>
                <StudentList students={items} />
                <nav className={styles.pages} aria-label="Pages of students">
                  <span>{`Page ${query.page} of ${pages} · ${total} ${total === 1 ? 'student' : 'students'}`}</span>
                  <Button
                    variant="secondary"
                    size="small"
                    disabled={query.page <= 1}
                    onClick={() => change({ page: Math.min(query.page - 1, pages) })}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="small"
                    disabled={query.page >= pages}
                    onClick={() => change({ page: query.page + 1 })}
                  >
                    Next
                  </Button>
                </nav>
              </div>
            )}
          </AsyncView>
        </section>
        {/* A boundary of its own: while a student's code loads, the list stays. */}
        <Suspense fallback={<Spinner />}>
          {student ?? <EmptyState title="Choose a student">Their results will open here.</EmptyState>}
        </Suspense>
      </div>
    </>
  );
}
