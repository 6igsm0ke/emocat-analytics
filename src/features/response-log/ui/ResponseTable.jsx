import { EmptyState } from '@/shared/ui';
import { COLUMNS } from '../model/types';
import { ResponseRow } from './ResponseRow';
import styles from './responseLog.module.css';

/** Presenter: the log as a table with a sticky head. Column heads sort. */
export function ResponseTable({ responses, sort, flagged, onSort, onToggleFlag }) {
  return (
    <div className={styles.table} role="table" aria-label="Responses" aria-rowcount={responses.length + 1}>
      <div className={`${styles.row} ${styles.head}`} role="row">
        <span role="columnheader">Flag</span>
        {COLUMNS.map((column) => (
          <span
            key={column.id}
            role="columnheader"
            aria-sort={sort.column !== column.id ? 'none' : sort.direction === 'asc' ? 'ascending' : 'descending'}
            className={column.numeric ? styles.numeric : undefined}
          >
            <button type="button" onClick={() => onSort(column.id)}>
              {column.label}
              {sort.column === column.id && <span aria-hidden="true">{sort.direction === 'asc' ? ' ↑' : ' ↓'}</span>}
            </button>
          </span>
        ))}
      </div>
      <div className={styles.body} role="rowgroup" data-testid="log-body">
        {responses.map((response) => (
          <ResponseRow
            key={response.id}
            response={response}
            flagged={flagged.includes(response.id)}
            onToggleFlag={() => onToggleFlag(response.id)}
          />
        ))}
        {responses.length === 0 && <EmptyState title="No answers match these filters" mascot="think" />}
      </div>
    </div>
  );
}
