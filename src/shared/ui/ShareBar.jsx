import styles from './ui.module.css';

/** A share (0…1) as a thin bar. Decorative: the number is always written next to it. */
export function ShareBar({ value, color, width = 72 }) {
  const percent = Math.max(0, Math.min(100, value * 100));
  return (
    <span className={styles.bar} style={{ width }} aria-hidden="true">
      <span className={styles.barFill} style={{ width: `${percent}%`, background: color }} />
    </span>
  );
}
