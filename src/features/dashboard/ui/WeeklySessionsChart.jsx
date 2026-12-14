import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatDate } from '@/shared/lib';
import { axisProps, Card, chartColors, gridProps, tooltipProps } from '@/shared/ui';
import styles from './dashboard.module.css';

export function WeeklySessionsChart({ data }) {
  const rows = data.map((w) => ({ week: formatDate(w.weekStart).replace(/ \d{4}$/, ''), Sessions: w.sessions }));
  const total = data.reduce((sum, w) => sum + w.sessions, 0);
  return (
    <Card title="Test sessions per week" aside={`${total} in ${data.length} weeks`}>
      <div className={styles.chartBox}>
        <ResponsiveContainer>
          <AreaChart data={rows} margin={{ left: -20, right: 12, top: 8 }}>
            <defs>
              <linearGradient id="sessions-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={chartColors.primary} stopOpacity={0.22} />
                <stop offset="1" stopColor={chartColors.primary} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="week" {...axisProps} />
            <YAxis allowDecimals={false} {...axisProps} />
            <Tooltip {...tooltipProps} cursor={{ stroke: 'var(--line-strong)' }} />
            <Area
              type="monotone"
              dataKey="Sessions"
              stroke={chartColors.primary}
              strokeWidth={2.5}
              fill="url(#sessions-fill)"
              dot={{ r: 4, fill: 'var(--surface)', stroke: chartColors.primary, strokeWidth: 2.5 }}
              activeDot={{ r: 6, fill: 'var(--surface)', stroke: chartColors.primary, strokeWidth: 3 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className={styles.caption}>Weeks start on Monday; the last point is the current, unfinished week.</p>
    </Card>
  );
}
