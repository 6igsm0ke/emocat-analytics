import styles from './ui.module.css';

export function Card({ title, children, className, ...rest }) {
  return (
    <section className={[styles.card, className ?? ''].join(' ')} {...rest}>
      {title && <h2 className={styles.cardTitle}>{title}</h2>}
      {children}
    </section>
  );
}
