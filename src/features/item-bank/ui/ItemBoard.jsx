import { ITEM_STATUSES } from '../model/types';
import { ItemCard } from './ItemCard';
import styles from './itemBank.module.css';

/** Presenter: one column per stage of the item lifecycle. */
export function ItemBoard({ columns, pendingIds, selectedId, onMove, onDelete, onSelect }) {
  return (
    <div className={styles.board}>
      {ITEM_STATUSES.map(({ value, label, hint }) => (
        <section key={value} className={styles.column} aria-label={label}>
          <header className={styles.columnHeader}>
            <span className={`${styles.stageDot} ${styles[`stage_${value}`]}`} aria-hidden="true" />
            <span>{label}</span>
            <span className={styles.columnCount}>{columns[value].length}</span>
          </header>
          <div className={styles.columnHint}>{hint}</div>
          <div className={styles.cards}>
            {columns[value].map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                pending={pendingIds.has(item.id)}
                selected={item.id === selectedId}
                onMove={onMove}
                onDelete={onDelete}
                onSelect={onSelect}
              />
            ))}
            {columns[value].length === 0 && <div className={styles.emptyColumn}>Nothing here</div>}
          </div>
        </section>
      ))}
    </div>
  );
}
