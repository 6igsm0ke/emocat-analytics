import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card } from '@/shared/ui';
import { EMOTION_META, percent } from '../model/types';
import styles from './dashboard.module.css';

const BEFORE = '#adb5bd';
const AFTER = '#4c6ef5';

export function EmotionShiftChart({ data }) {
  const rows = data.map((d) => ({
    state: EMOTION_META[d.state].label,
    Before: Math.round(d.before * 100),
    After: Math.round(d.after * 100),
  }));
  const anxious = data.find((d) => d.state === 'anxious');
  return (
    <Card title="Emotional state before and after the test">
      <div className={styles.chartBox}>
        <ResponsiveContainer>
          <BarChart data={rows} margin={{ left: -16, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="state" tick={{ fill: 'var(--text)', fontSize: 13 }} stroke="var(--border)" />
            <YAxis unit="%" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} stroke="var(--border)" />
            <Tooltip cursor={{ fill: 'var(--surface-2)' }} formatter={(v) => `${v}%`} />
            <Bar dataKey="Before" fill={BEFORE} radius={[3, 3, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="After" fill={AFTER} radius={[3, 3, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span className={styles.swatch} style={{ background: BEFORE }} />
          Before
        </span>
        <span className={styles.legendItem}>
          <span className={styles.swatch} style={{ background: AFTER }} />
          After
        </span>
        {anxious && (
          <span>
            Anxious: {percent(anxious.before)} → {percent(anxious.after)} of sessions
          </span>
        )}
      </div>
    </Card>
  );
}
