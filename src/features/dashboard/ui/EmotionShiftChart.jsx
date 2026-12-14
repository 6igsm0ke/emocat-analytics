import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { axisProps, Card, chartColors, gridProps, tooltipProps } from '@/shared/ui';
import { EMOTION_META, percent } from '../model/types';
import styles from './dashboard.module.css';

const BEFORE = chartColors.secondary;
const AFTER = chartColors.primary;

export function EmotionShiftChart({ data }) {
  const rows = data.map((d) => ({
    state: EMOTION_META[d.state].label,
    Before: Math.round(d.before * 100),
    After: Math.round(d.after * 100),
  }));
  const anxious = data.find((d) => d.state === 'anxious');
  return (
    <Card
      title="Emotional state before and after the test"
      aside={anxious && `Anxious: ${percent(anxious.before)} → ${percent(anxious.after)} of sessions`}
    >
      <div className={styles.chartBox}>
        <ResponsiveContainer>
          <BarChart data={rows} margin={{ left: -20, right: 4, top: 8 }} barGap={4} barCategoryGap="22%">
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="state" {...axisProps} tick={{ fill: chartColors.ink, fontSize: 13, fontWeight: 600 }} />
            <YAxis unit="%" {...axisProps} />
            <Tooltip {...tooltipProps} formatter={(v) => `${v}%`} />
            <Bar dataKey="Before" fill={BEFORE} radius={[6, 6, 2, 2]} isAnimationActive={false} />
            <Bar dataKey="After" fill={AFTER} radius={[6, 6, 2, 2]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span className={styles.swatch} style={{ background: BEFORE }} />
          Before the test
        </span>
        <span className={styles.legendItem}>
          <span className={styles.swatch} style={{ background: AFTER }} />
          After the test
        </span>
      </div>
    </Card>
  );
}
