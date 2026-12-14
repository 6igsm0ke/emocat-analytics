import { Card, ShareBar } from '@/shared/ui';
import { percent, signed } from '../model/types';
import styles from './dashboard.module.css';

const WARN_SHARE = 0.25;

/** Presenter: class-level aggregates only; no individual student's emotional data is shown. */
export function ClassTable({ data }) {
  return (
    <Card title="By class" aside={`${data.length} classes`}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Class</th>
            <th scope="col">Students</th>
            <th scope="col">Mean θ</th>
            <th scope="col">Anxious before test</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => {
            const warn = row.preTestAnxietyShare >= WARN_SHARE;
            return (
              <tr key={row.classId}>
                <th scope="row">{row.className}</th>
                <td>{row.students}</td>
                <td>{signed(row.meanTheta)}</td>
                <td>
                  <span className={styles.shareCell}>
                    <ShareBar value={row.preTestAnxietyShare} color={warn ? 'var(--warning)' : undefined} />
                    <span className={warn ? styles.warnCell : undefined}>{percent(row.preTestAnxietyShare)}</span>
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={styles.caption}>
        Only class-level aggregates are shown here. Individual emotional data is visible to the school psychologist alone.
      </p>
    </Card>
  );
}
