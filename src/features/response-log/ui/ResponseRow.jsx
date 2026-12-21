import { memo } from 'react';
import { Badge, ShareBar } from '@/shared/ui';
import { MISFIT_Z } from '../model/types';
import styles from './responseLog.module.css';

const signed = (x) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(2)}`;

/** Presenter: one answer. Memoised: flagging one row must not re-render the others. */
export const ResponseRow = memo(function ResponseRow({ response, rowIndex, flagged, onToggleFlag }) {
  const { probability: p, residual: z } = response;
  return (
    <div className={`${styles.row} ${flagged ? styles.flagged : ''}`} role="row" aria-rowindex={rowIndex}>
      <span role="cell">
        <input
          type="checkbox"
          aria-label={`Flag answer ${response.id}`}
          checked={flagged}
          onChange={() => onToggleFlag(response.id)}
        />
      </span>
      <span role="cell">{response.date}</span>
      <span role="cell">{response.session}</span>
      <span role="cell">{response.className}</span>
      <span role="cell" className={styles.item} title={response.stem}>
        {response.stem}
      </span>
      <span role="cell" className={styles.numeric}>
        {signed(response.theta)}
      </span>
      <span role="cell" className={styles.numeric}>
        {signed(response.b)}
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
});
