import { memo } from 'react';
import { List } from 'react-window';
import { EmptyState } from '@/shared/ui';
import { COLUMNS } from '../model/types';
import { ResponseRow } from './ResponseRow';
import styles from './responseLog.module.css';

const ROW_HEIGHT = 44;
const BODY_HEIGHT = 13 * ROW_HEIGHT;

const keyOf = (index, { rows }) => rows[index].id;

/**
 * Adapter between react-window, which knows an index and a position, and the row presenter. react-window makes a new
 * `style` object whenever the row data changes; it stays on this wrapper, so React.memo on ResponseRow keeps working.
 */
function VirtualRow({ index, style, rows, flagged, onToggleFlag }) {
  const response = rows[index];
  return (
    <div role="presentation" style={style}>
      <ResponseRow response={response} rowIndex={index + 2} flagged={flagged.has(response.id)} onToggleFlag={onToggleFlag} />
    </div>
  );
}

/**
 * Presenter: the log as a table; column heads sort. Only the rows in view (and a few around them) are in the DOM.
 * `aria-rowcount` and `aria-rowindex` tell assistive technology about the rest.
 */
export const ResponseTable = memo(function ResponseTable({ responses, sort, flagged, onSort, onToggleFlag }) {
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
      {responses.length === 0 ? (
        <div className={styles.body} data-testid="log-body">
          <EmptyState title="No answers match these filters" mascot="think" />
        </div>
      ) : (
        <List
          className={styles.body}
          role="rowgroup"
          data-testid="log-body"
          rowComponent={VirtualRow}
          rowCount={responses.length}
          rowHeight={ROW_HEIGHT}
          rowKey={keyOf}
          rowProps={{ rows: responses, flagged, onToggleFlag }}
          overscanCount={6}
          defaultHeight={BODY_HEIGHT}
          style={{ height: BODY_HEIGHT }}
        />
      )}
    </div>
  );
});
