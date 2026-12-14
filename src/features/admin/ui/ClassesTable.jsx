import { Chevron } from '@/shared/ui';
import styles from './admin.module.css';

/** Presenter: who leads each class. The options are the active teachers plus "Unassigned". */
export function ClassesTable({ label = 'Classes', classes, teacherOptions, pendingIds, onAssign }) {
  return (
    <div className={styles.scroll}>
      <table className={styles.table} aria-label={label}>
        <thead>
          <tr>
            <th scope="col">Class</th>
            <th scope="col" className={styles.end}>
              Grade
            </th>
            <th scope="col" className={styles.end}>
              Students
            </th>
            <th scope="col" className={styles.end}>
              Teacher
            </th>
          </tr>
        </thead>
        <tbody>
          {classes.map((cls) => {
            const pending = pendingIds.has(cls.id);
            return (
              <tr key={cls.id} className={pending ? styles.pending : undefined} aria-busy={pending || undefined}>
                <th scope="row">{cls.name}</th>
                <td className={`${styles.end} ${styles.number}`}>{cls.grade}</td>
                <td className={`${styles.end} ${styles.number}`}>{cls.students}</td>
                <td className={styles.end}>
                  <span className={styles.selectWrap}>
                    <select
                      aria-label={`Teacher of ${cls.name}`}
                      className={`${styles.select} ${styles.teacherSelect} ${cls.teacherId ? '' : styles.unassigned}`}
                      value={cls.teacherId ?? ''}
                      disabled={pending}
                      onChange={(e) => onAssign(cls.id, e.target.value || null)}
                    >
                      {teacherOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <Chevron className={styles.chevron} />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
