import styles from './ui.module.css';

export function PageHeader({ title, subtitle, actions }) {
  return (
    <header className={styles.pageHeader}>
      <div>
        <h1 className={styles.pageTitle}>{title}</h1>
        {subtitle && <p className={styles.pageSubtitle}>{subtitle}</p>}
      </div>
      {actions && <div>{actions}</div>}
    </header>
  );
}
