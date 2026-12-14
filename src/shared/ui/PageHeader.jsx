import { Cat, CatBubble } from './Cat';
import { catDrop } from './catGeometry';
import styles from './ui.module.css';

const PERCHED_WIDTH = 92;

/** `mascot` = { pose, bubble? }: the cat sits on the hairline under the head (wide screens only). */
export function PageHeader({ eyebrow, title, subtitle, actions, mascot }) {
  return (
    <header className={styles.pageHeader}>
      <div className={styles.pageHeaderText}>
        {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
        <h1 className={styles.pageTitle}>{title}</h1>
        {subtitle && <p className={styles.pageSubtitle}>{subtitle}</p>}
      </div>
      {mascot && (
        <div className={styles.perch} style={{ bottom: -catDrop(PERCHED_WIDTH) - 1 }} aria-hidden="true">
          {mascot.bubble && <CatBubble tail="right">{mascot.bubble}</CatBubble>}
          <Cat pose={mascot.pose} width={PERCHED_WIDTH} perched />
        </div>
      )}
      {actions && <div className={styles.pageActions}>{actions}</div>}
    </header>
  );
}
