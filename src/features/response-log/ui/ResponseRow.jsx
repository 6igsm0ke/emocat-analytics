import { formatDate } from '@/shared/lib';
import { Badge, ShareBar } from '@/shared/ui';
import { probability, residual } from '../model/responseStats';
import { MISFIT_Z } from '../model/types';
import styles from './responseLog.module.css';

const signed = (x) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(2)}`;

/** Presenter: one answer. */
export function ResponseRow({ response, flagged, onToggleFlag }) {
  const p = probability(response);
  const z = residual(response);
  return (
    <div className={`${styles.row} ${flagged ? styles.flagged : ''}`} role="row">
      <span role="cell">
        <input type="checkbox" aria-label={`Flag answer ${response.id}`} checked={flagged} onChange={onToggleFlag} />
      </span>
      <span role="cell">{formatDate(response.answeredAt)}</span>
      <span role="cell">{response.session}</span>
      <span role="cell">{response.className}</span>
      <span role="cell" className={styles.item} title={response.stem}>
        {response.stem}
      </span>
      <span role="cell" className={styles.numeric}>
        {signed(response.theta)}
      </span>
      <span role="cell" className={styles.numeric}>
        {signed(response.irt.b)}
      </span>
      <span role="cell" className={`${styles.numeric} ${styles.share}`}>
        <ShareBar value={p} width={40} />
        {p.toFixed(2)}
      </span>
      <span role="cell">
        <Badge tone={response.correct ? 'success' : 'critical'}>{response.correct ? 'correct' : 'wrong'}</Badge>
      </span>
      <span role="cell" className={`${styles.numeric} ${Math.abs(z) > MISFIT_Z ? styles.misfit : ''}`}>
        {signed(z)}
      </span>
      <span role="cell" className={styles.numeric}>
        {response.seconds}
      </span>
    </div>
  );
}
