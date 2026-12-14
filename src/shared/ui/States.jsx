import { Button } from './Button';
import { Cat } from './Cat';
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

export function EmptyState({ title, mascot, children }) {
  return (
    <div className={styles.state}>
      {mascot && <Cat pose={mascot} width={108} className={styles.stateCat} />}
      <span className={styles.stateTitle}>{title}</span>
      {children}
    </div>
  );
}
