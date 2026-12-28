import { useOutletContext } from 'react-router-dom';
import { formatDate } from '@/shared/lib';
import { signed } from '../model/types';
import styles from './students.module.css';

export default function StudentSessions() {
  const { sessions } = useOutletContext();
  return (
    <table className={styles.table} aria-label="Test sessions">
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col">Ability θ</th>
          <th scope="col">Items</th>
        </tr>
      </thead>
      <tbody>
        {sessions.map((s) => (
          <tr key={s.completedAt}>
            <td>{formatDate(s.completedAt)}</td>
            <td>{signed(s.theta)}</td>
            <td>{s.testLength}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
