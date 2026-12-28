import { Suspense, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link, NavLink, Outlet, useLocation, useParams } from 'react-router-dom';
import { useAppDispatch, useCan } from '@/shared/lib';
import { Spinner } from '@/shared/ui';
import { fetchStudent, selectProfile } from '../model/studentsSlice';
import { RequestView } from './RequestView';
import styles from './students.module.css';

/** Layout route of /students/:studentId: loads the student once and shares them with the tabs through the outlet. */
export default function StudentPage() {
  const { studentId } = useParams();
  const { search } = useLocation();
  const dispatch = useAppDispatch();
  const can = useCan();
  const profile = useSelector(selectProfile);

  const load = useCallback(() => dispatch(fetchStudent(studentId)), [dispatch, studentId]);
  useEffect(() => {
    const request = load();
    return () => request.abort();
  }, [load]);

  const base = `/students/${studentId}`;
  const tabs = [
    { to: base, label: 'Overview', end: true },
    { to: `${base}/sessions`, label: 'Sessions' },
    ...(can('students:wellbeing') ? [{ to: `${base}/wellbeing`, label: 'Wellbeing' }] : []),
  ];

  return (
    <section className={styles.detail} aria-label="Student">
      <RequestView request={profile} onRetry={load} loadingLabel="Loading the student…">
        {(student) => (
          <>
            <header className={styles.detailHead}>
              <div>
                <h2>{student.name}</h2>
                <span className={styles.meta}>Class {student.className}</span>
              </div>
              <Link to={{ pathname: '/students', search }}>Close</Link>
            </header>
            <nav className={styles.tabs} aria-label="Student sections">
              {tabs.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={{ pathname: to, search }}
                  end={end}
                  className={({ isActive }) => `${styles.tab} ${isActive ? styles.currentTab : ''}`}
                >
                  {label}
                </NavLink>
              ))}
            </nav>
            <Suspense fallback={<Spinner />}>
              <Outlet context={student} />
            </Suspense>
          </>
        )}
      </RequestView>
    </section>
  );
}
