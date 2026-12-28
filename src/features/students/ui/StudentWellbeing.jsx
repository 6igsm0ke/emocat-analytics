import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { formatDate, useAppDispatch } from '@/shared/lib';
import { Badge } from '@/shared/ui';
import { fetchWellbeing, selectWellbeing } from '../model/studentsSlice';
import { RequestView } from './RequestView';
import styles from './students.module.css';

const TONE = { calm: 'success', neutral: 'neutral', anxious: 'warning' };

/** Behind the `students:wellbeing` guard, and the server checks it again. */
export default function StudentWellbeing() {
  const { studentId } = useParams();
  const dispatch = useAppDispatch();
  const request = useSelector(selectWellbeing);
  const load = useCallback(() => dispatch(fetchWellbeing(studentId)), [dispatch, studentId]);
  useEffect(() => {
    const pending = load();
    return () => pending.abort();
  }, [load]);

  return (
    <RequestView request={request} onRetry={load} loadingLabel="Loading wellbeing…">
      {(records) => (
        <table className={styles.table} aria-label="Self-reported emotions">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Before the test</th>
              <th scope="col">After the test</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.completedAt}>
                <td>{formatDate(r.completedAt)}</td>
                <td>
                  <Badge tone={TONE[r.before]}>{r.before}</Badge>
                </td>
                <td>
                  <Badge tone={TONE[r.after]}>{r.after}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </RequestView>
  );
}
