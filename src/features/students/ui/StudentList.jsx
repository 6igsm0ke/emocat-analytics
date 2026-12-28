import { NavLink, useLocation } from 'react-router-dom';
import { signed } from '../model/types';
import styles from './students.module.css';

/** Presenter. Every link carries the current filters, so they survive opening a student. */
export function StudentList({ students }) {
  const { search } = useLocation();
  return (
    <ul className={styles.list}>
      {students.map((s) => (
        <li key={s.id}>
          <NavLink
            to={{ pathname: `/students/${s.id}`, search }}
            className={({ isActive }) => `${styles.student} ${isActive ? styles.current : ''}`}
          >
            <span className={styles.name}>{s.name}</span>
            <span className={styles.meta}>{s.className}</span>
            <span className={styles.theta}>{signed(s.theta)}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
