import { Card } from '@/shared/ui';
import { percent, signed } from '../model/types';
import styles from './dashboard.module.css';

/** Presenter: class-level aggregates only; no individual student's emotional data is shown. */
export function ClassTable({ data }) {
  return (
    <Card title="By class">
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
          {data.map((row) => (
            <tr key={row.classId}>
              <th scope="row">{row.className}</th>
              <td>{row.students}</td>
              <td>{signed(row.meanTheta)}</td>
              <td className={row.preTestAnxietyShare >= 0.25 ? styles.warnCell : undefined}>
                {percent(row.preTestAnxietyShare)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.caption}>
        Only class-level aggregates are shown here. Individual emotional data is visible to the school psychologist alone.
      </p>
    </Card>
  );
}
