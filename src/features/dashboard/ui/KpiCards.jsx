import { Card } from '@/shared/ui';
import { percent, signed } from '../model/types';
import styles from './dashboard.module.css';

/** Presenter: headline numbers of the assessment programme. */
export function KpiCards({ summary }) {
  const { totals } = summary;
  const items = [
    { id: 'students', label: 'Students assessed', value: String(totals.students), hint: `${totals.sessions} test sessions` },
    { id: 'theta', label: 'Mean ability θ', value: signed(totals.meanTheta), hint: 'latest estimate per student' },
    { id: 'length', label: 'Mean test length', value: totals.meanTestLength.toFixed(1), hint: 'items until SE(θ) ≤ 0.30' },
    {
      id: 'anxiety',
      label: 'Anxious before test',
      value: percent(totals.preTestAnxietyShare),
      hint: 'share of sessions, self-report',
      warn: totals.preTestAnxietyShare >= 0.2,
    },
    { id: 'items', label: 'Active items', value: String(totals.activeItems), hint: 'available to the adaptive test' },
  ];
  return (
    <div className={styles.kpis}>
      {items.map((item) => (
        <Card key={item.id} className={styles.kpi}>
          <div className={styles.kpiLabel}>{item.label}</div>
          <div className={`${styles.kpiValue} ${item.warn ? styles.kpiWarn : ''}`} data-testid={`kpi-${item.id}`}>
            {item.value}
          </div>
          <div className={styles.kpiHint}>{item.hint}</div>
        </Card>
      ))}
    </div>
  );
}
