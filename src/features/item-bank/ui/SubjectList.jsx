import { NavLink } from 'react-router-dom';
import styles from './itemBank.module.css';

/** Presenter: the subjects of the item bank, active one highlighted. */
export function SubjectList({ subjects }) {
  return (
    <nav aria-label="Subjects">
      <ul className={styles.subjectList}>
        {subjects.map((subject) => (
          <li key={subject.id}>
            <NavLink
              to={`/items/${subject.id}`}
              className={({ isActive }) => `${styles.subjectLink} ${isActive ? styles.subjectLinkActive : ''}`}
            >
              <span className={styles.dot} style={{ background: subject.color }} aria-hidden="true" />
              <span className={styles.subjectText}>
                {subject.name}
                <span className={styles.subjectMeta}>{subject.gradeBand}</span>
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
