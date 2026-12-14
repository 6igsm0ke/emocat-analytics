import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatDate } from '@/shared/lib';
import { Card } from '@/shared/ui';
import styles from './dashboard.module.css';

export function WeeklySessionsChart({ data }) {
  const rows = data.map((w) => ({ week: formatDate(w.weekStart).replace(/ \d{4}$/, ''), Sessions: w.sessions }));
  return (
    <Card title="Test sessions per week">
      <div className={styles.chartBox}>
        <ResponsiveContainer>
          <LineChart data={rows} margin={{ left: -16, right: 16, top: 8 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="week" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} stroke="var(--border)" />
            <YAxis allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} stroke="var(--border)" />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="Sessions"
              stroke="#4c6ef5"
              strokeWidth={2.5}
              dot={{ r: 3 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className={styles.caption}>Weeks start on Monday; the last point is the current, unfinished week.</p>
    </Card>
  );
}
