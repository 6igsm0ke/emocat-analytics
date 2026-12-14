import styles from './settings.module.css';

export function SettingRow({ label, hint, children }) {
  return (
    <div className={styles.row}>
      <div className={styles.rowText}>
        <span className={styles.rowLabel}>{label}</span>
        {hint && <span className={styles.rowHint}>{hint}</span>}
      </div>
      <div>{children}</div>
    </div>
  );
}
