import { Button } from '@/shared/ui';
import styles from './admin.module.css';

/** Presenter: "9–13 of 13" with Previous and Next. */
export function Pagination({ label, from, to, total, hasPrevious, hasNext, onPrevious, onNext }) {
  return (
    <nav className={styles.pagination} aria-label={label}>
      <span className={styles.range}>{`${from}–${to} of ${total}`}</span>
      <span className={styles.pageButtons}>
        <Button variant="secondary" size="small" onClick={onPrevious} disabled={!hasPrevious}>
          Previous
        </Button>
        <Button variant="secondary" size="small" onClick={onNext} disabled={!hasNext}>
          Next
        </Button>
      </span>
    </nav>
  );
}
