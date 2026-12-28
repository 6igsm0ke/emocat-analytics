import { memo } from 'react';
import { formatRelativeTime, useClock } from '@/shared/lib';
import { Badge, Chevron } from '@/shared/ui';
import { difficultyBand, MIN_CALIBRATION_RESPONSES } from '../model/irt';
import { ITEM_STATUSES } from '../model/types';
import styles from './itemBank.module.css';

/** Signed number with a true minus sign, e.g. +0.27 or −1.93. */
const signed = (x) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(2)}`;

const bandTone = { easy: 'success', medium: 'info', hard: 'critical' };

/** Presenter. Without `onMove` the card is read-only. The clock comes from DI, so relative times are deterministic in tests. */
export const ItemCard = memo(function ItemCard({ item, pending, selected, onMove, onDelete, onSelect }) {
  const now = useClock().now();
  const band = difficultyBand(item.irt.b);
  const needsResponses = item.status === 'pilot' && item.responses < MIN_CALIBRATION_RESPONSES;

  return (
    <article
      className={`${styles.card} ${pending ? styles.cardPending : ''} ${selected ? styles.cardSelected : ''}`}
      aria-busy={pending}
      aria-label={item.stem}
    >
      <div className={styles.cardTop}>
        <span className={styles.topic}>{item.topic}</span>
        <Badge tone={bandTone[band]}>{band}</Badge>
      </div>
      <button type="button" className={styles.stem} onClick={() => onSelect(item.id)} title="Show item curves">
        {item.stem}
      </button>
      <dl className={styles.params} aria-label="IRT parameters">
        <div>
          <dt>a</dt>
          <dd>{item.irt.a.toFixed(2)}</dd>
        </div>
        <div>
          <dt>b</dt>
          <dd>{signed(item.irt.b)}</dd>
        </div>
        <div>
          <dt>c</dt>
          <dd>{item.irt.c.toFixed(2)}</dd>
        </div>
      </dl>
      <div className={styles.cardMeta}>
        <span>{item.responses} responses</span>
        <span>{formatRelativeTime(item.updatedAt, now)}</span>
      </div>
      {needsResponses && <div className={styles.warn}>Needs {MIN_CALIBRATION_RESPONSES - item.responses} more to activate</div>}
      {onMove && (
        <div className={styles.cardActions}>
          <span className={styles.statusControl}>
            <select
              className={styles.statusSelect}
              aria-label={`Status of ${item.stem}`}
              value={item.status}
              disabled={pending}
              onChange={(e) => onMove(item.id, e.target.value)}
            >
              {ITEM_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <Chevron className={styles.statusChevron} />
          </span>
          <button
            type="button"
            className={styles.iconButton}
            aria-label={`Delete ${item.stem}`}
            title="Delete"
            onClick={() => onDelete(item.id)}
            disabled={pending}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
            </svg>
          </button>
        </div>
      )}
    </article>
  );
});
