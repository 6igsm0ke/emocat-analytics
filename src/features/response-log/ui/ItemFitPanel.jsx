import { CartesianGrid, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts';
import { axisProps, Card, chartColors, gridProps, tooltipProps } from '@/shared/ui';
import styles from './responseLog.module.css';

const percent = (share) => `${Math.round(share * 100)}%`;

/** Presenter: one dot per item. Far from the diagonal = the item does not behave as its parameters say. */
export function ItemFitPanel({ fit }) {
  return (
    <Card title="Item fit" aside={`${fit.length} items`} className={styles.fit}>
      <div className={styles.fitGrid}>
        <div className={styles.fitChart}>
          <ResponsiveContainer>
            <ScatterChart margin={{ left: -12, right: 12, top: 8, bottom: 4 }}>
              <CartesianGrid {...gridProps} />
              <XAxis type="number" dataKey="expected" name="Expected" domain={[0, 1]} tickFormatter={percent} {...axisProps} />
              <YAxis type="number" dataKey="observed" name="Observed" domain={[0, 1]} tickFormatter={percent} {...axisProps} />
              <Tooltip {...tooltipProps} formatter={(value) => percent(value)} />
              <ReferenceLine
                segment={[
                  { x: 0, y: 0 },
                  { x: 1, y: 1 },
                ]}
                stroke="var(--faint)"
                strokeDasharray="4 4"
              />
              <Scatter data={fit} fill={chartColors.primary} isAnimationActive={false} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        <div>
          <h3 className={styles.fitTitle}>Furthest from the model</h3>
          <ul className={styles.fitList}>
            {fit.slice(0, 5).map((item) => (
              <li key={item.itemId}>
                <span>{item.stem}</span>
                <span className={styles.fitNumbers}>
                  {percent(item.observed)} correct, {percent(item.expected)} expected, outfit {item.outfit.toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
