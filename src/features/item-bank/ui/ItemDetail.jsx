import { useMemo } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge, Button, Card } from '@/shared/ui';
import { itemCurves } from '../model/irt';
import { statusLabel } from '../model/types';
import styles from './itemBank.module.css';

const P_COLOR = '#4c6ef5';
const I_COLOR = '#f08c00';

/** Presenter: the item's characteristic curve P(θ) and information I(θ) from its 3PL parameters. */
export function ItemDetail({ item, onClose }) {
  const curves = useMemo(() => itemCurves(item.irt), [item.irt]);
  const peak = curves.reduce((best, point) => (point.information > best.information ? point : best), curves[0]);

  return (
    <Card aria-label="Item details">
      <div className={styles.detailHeader}>
        <div>
          <h2 className={styles.detailTitle}>{item.stem}</h2>
          <div className={styles.note}>
            {item.topic} · <Badge>{statusLabel(item.status)}</Badge>
          </div>
        </div>
        <Button variant="ghost" size="small" onClick={onClose}>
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
              <LineChart data={curves} margin={{ top: 8, right: 8, left: -8, bottom: 4 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="theta"
                  type="number"
                  domain={[-3, 3]}
                  ticks={[-3, -2, -1, 0, 1, 2, 3]}
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  stroke="var(--border)"
                />
                <YAxis yAxisId="p" domain={[0, 1]} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} stroke="var(--border)" />
                <YAxis
                  yAxisId="i"
                  orientation="right"
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  stroke="var(--border)"
                />
                <Tooltip formatter={(value) => Number(value).toFixed(3)} labelFormatter={(theta) => `θ = ${theta}`} />
                <ReferenceLine yAxisId="p" x={item.irt.b} stroke="var(--text-muted)" strokeDasharray="4 4" />
                <Line
                  yAxisId="p"
                  type="monotone"
                  dataKey="probability"
                  name="P(correct)"
                  stroke={P_COLOR}
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="i"
                  type="monotone"
                  dataKey="information"
                  name="Information"
                  stroke={I_COLOR}
                  strokeWidth={2}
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
            <span>dashed line: θ = b</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
