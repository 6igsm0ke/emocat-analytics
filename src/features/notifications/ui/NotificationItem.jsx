import { formatRelativeTime } from '@/shared/lib';
import styles from './notifications.module.css';

const GLYPHS = {
  info: <path d="M12 6.5h.01M12 11v7" />,
  success: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  warning: <path d="M12 6v8M12 18h.01" />,
};

export function NotificationItem({ notification, now, onMarkRead }) {
  return (
    <li className={`${styles.item} ${notification.read ? '' : styles.unread}`}>
      <span className={`${styles.kind} ${styles[notification.kind]}`} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          {GLYPHS[notification.kind] ?? GLYPHS.info}
        </svg>
      </span>
      <div className={styles.itemBody}>
        <div className={styles.itemTitle}>
          {!notification.read && <span className={styles.srOnly}>Unread: </span>}
          {notification.title}
        </div>
        <div className={styles.itemMessage}>{notification.message}</div>
        {!notification.read && onMarkRead && (
          <button type="button" className={styles.markRead} onClick={() => onMarkRead(notification.id)}>
            Mark as read
          </button>
        )}
      </div>
      <div className={styles.itemSide}>
        <time className={styles.itemTime} dateTime={notification.createdAt}>
          {formatRelativeTime(notification.createdAt, now)}
        </time>
        {!notification.read && <span className={styles.unreadDot} aria-hidden="true" />}
      </div>
    </li>
  );
}
