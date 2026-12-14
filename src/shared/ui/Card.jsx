import styles from './ui.module.css';

const VARIANTS = { plain: styles.plain, boxed: styles.boxed, sunken: styles.sunkenCard };

/**
 * A part of a page. `plain` (the default) is not a box: a hairline above and a title, so a page
 * reads as one surface. `boxed` is for things that float (details, sign-in), `sunken` for forms.
 */
export function Card({ title, aside, variant = 'plain', children, className, ...rest }) {
  return (
    <section className={[styles.card, VARIANTS[variant], className ?? ''].join(' ')} {...rest}>
      {(title || aside) && (
        <div className={styles.cardHead}>
          {title && <h2 className={styles.cardTitle}>{title}</h2>}
          {aside && <span className={styles.cardAside}>{aside}</span>}
        </div>
      )}
      {children}
    </section>
  );
}
