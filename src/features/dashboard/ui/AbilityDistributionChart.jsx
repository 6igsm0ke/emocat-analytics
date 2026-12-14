import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card } from '@/shared/ui';
import styles from './dashboard.module.css';

const fmt = (v) => (v > 0 ? `+${v}` : String(v)).replace('-', '−');
const rangeOf = (from) => `θ from ${fmt(from)} to ${fmt(from + 0.5)}`;

export function AbilityDistributionChart({ data }) {
  const rows = data.map((bin) => ({ from: bin.from, Students: bin.students }));
  return (
    <Card title="Distribution of ability estimates θ">
      <div className={styles.chartBox}>
        <ResponsiveContainer>
          <BarChart data={rows} margin={{ left: -16, right: 8, top: 8 }} barCategoryGap={2}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="from"
              tickFormatter={fmt}
              tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
              stroke="var(--border)"
              interval={1}
            />
            <YAxis allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} stroke="var(--border)" />
            <Tooltip cursor={{ fill: 'var(--surface-2)' }} labelFormatter={(from) => rangeOf(Number(from))} />
            <Bar dataKey="Students" fill="#4c6ef5" radius={[3, 3, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className={styles.caption}>Students by their latest θ, in bins of 0.5 (0 = average, ±1 = one standard deviation).</p>
    </Card>
  );
}
