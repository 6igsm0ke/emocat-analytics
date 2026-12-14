import { useMemo } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { axisProps, Badge, Button, Card, chartColors, gridProps, tooltipProps } from '@/shared/ui';
import { itemCurves } from '../model/irt';
import { statusLabel } from '../model/types';
import styles from './itemBank.module.css';

const P_COLOR = chartColors.primary;
const I_COLOR = chartColors.tertiary;

/** Presenter: the item's characteristic curve P(θ) and information I(θ) from its 3PL parameters. */
export function ItemDetail({ item, onClose }) {
  const curves = useMemo(() => itemCurves(item.irt), [item.irt]);
  const peak = curves.reduce((best, point) => (point.information > best.information ? point : best), curves[0]);

  return (
    <Card variant="boxed" aria-label="Item details">
      <div className={styles.detailHeader}>
        <div className={styles.detailHeading}>
          <span className={styles.detailMeta}>
            {item.topic} <Badge>{statusLabel(item.status)}</Badge>
          </span>
          <h2 className={styles.detailTitle}>{item.stem}</h2>
        </div>
        <Button variant="secondary" size="small" onClick={onClose}>
          Close
        </Button>
      </div>
      <div className={styles.detail}>
        <div>
          <table className={styles.paramTable}>
            <tbody>
              <tr>
                <td>Discrimination a</td>
                <td>{item.irt.a.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Difficulty b</td>
                <td>{item.irt.b.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Guessing c</td>
                <td>{item.irt.c.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Responses</td>
                <td>{item.responses}</td>
              </tr>
            </tbody>
          </table>
          <p className={styles.note}>
            The item measures most precisely around θ = {peak.theta.toFixed(2)}, where its information is{' '}
            {peak.information.toFixed(2)}. The adaptive test selects it for students whose current ability estimate is near that
            point.
          </p>
        </div>
        <div>
          <div className={styles.chartBox}>
            <ResponsiveContainer>
              <LineChart data={curves} margin={{ top: 8, right: 0, left: -12, bottom: 4 }}>
                <CartesianGrid {...gridProps} />
                <XAxis dataKey="theta" type="number" domain={[-3, 3]} ticks={[-3, -2, -1, 0, 1, 2, 3]} {...axisProps} />
                <YAxis yAxisId="p" domain={[0, 1]} {...axisProps} />
                <YAxis yAxisId="i" orientation="right" {...axisProps} />
                <Tooltip
                  {...tooltipProps}
                  cursor={{ stroke: 'var(--line-strong)' }}
                  formatter={(value) => Number(value).toFixed(3)}
                  labelFormatter={(theta) => `θ = ${theta}`}
                />
                <ReferenceLine yAxisId="p" x={item.irt.b} stroke="var(--faint)" strokeDasharray="4 4" />
                <Line
                  yAxisId="p"
                  type="monotone"
                  dataKey="probability"
                  name="P(correct)"
                  stroke={P_COLOR}
                  strokeWidth={3}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="i"
                  type="monotone"
                  dataKey="information"
                  name="Information"
                  stroke={I_COLOR}
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className={styles.legend}>
            <span>
              <span className={styles.swatch} style={{ background: P_COLOR }} />
              P(correct | θ), left axis
            </span>
            <span>
              <span className={styles.swatch} style={{ background: I_COLOR }} />
              Information I(θ), right axis
            </span>
            <span>
              <span className={`${styles.swatch} ${styles.swatchDashed}`} />θ = b
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
