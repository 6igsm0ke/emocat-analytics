import { Button } from './Button';
import styles from './ui.module.css';

export function ErrorState({ message, onRetry }) {
  return (
    <div className={styles.errorBox} role="alert">
      <span className={styles.errorIcon} aria-hidden="true">
        !
      </span>
      <span className={styles.errorText}>
        <span className={styles.stateTitle}>Could not load data</span>
        <span>{message}</span>
      </span>
      {onRetry && (
        <Button variant="secondary" size="small" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className={styles.state}>
      <span className={styles.stateTitle}>{title}</span>
      {children}
    </div>
  );
}
