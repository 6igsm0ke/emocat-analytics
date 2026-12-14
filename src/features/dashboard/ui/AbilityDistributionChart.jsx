import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { axisProps, Card, chartColors, gridProps, tooltipProps } from '@/shared/ui';
import styles from './dashboard.module.css';

const fmt = (v) => (v > 0 ? `+${v}` : String(v)).replace('-', '−');
const rangeOf = (from) => `θ from ${fmt(from)} to ${fmt(from + 0.5)}`;

export function AbilityDistributionChart({ data }) {
  const rows = data.map((bin) => ({ from: bin.from, Students: bin.students }));
  return (
    <Card title="Distribution of ability estimates θ" aside="students per 0.5 of θ">
      <div className={styles.chartBox}>
        <ResponsiveContainer>
          <BarChart data={rows} margin={{ left: -20, right: 4, top: 8 }} barCategoryGap={3}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="from" tickFormatter={fmt} interval={1} {...axisProps} />
            <YAxis allowDecimals={false} {...axisProps} />
            <Tooltip {...tooltipProps} labelFormatter={(from) => rangeOf(Number(from))} />
            <Bar dataKey="Students" fill={chartColors.primary} radius={[6, 6, 2, 2]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className={styles.caption}>Students by their latest θ (0 = average, ±1 = one standard deviation).</p>
    </Card>
  );
}
