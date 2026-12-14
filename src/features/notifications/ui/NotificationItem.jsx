import { formatRelativeTime } from '@/shared/lib';
import { Button } from '@/shared/ui';
import styles from './notifications.module.css';

export function NotificationItem({ notification, now, onMarkRead }) {
  return (
    <li className={`${styles.item} ${notification.read ? '' : styles.unread}`}>
      <span className={`${styles.kind} ${styles[notification.kind]}`} aria-hidden="true" />
      <div>
        <div className={styles.itemTitle}>{notification.title}</div>
        <div className={styles.itemMessage}>{notification.message}</div>
        {!notification.read && onMarkRead && (
          <Button
            variant="ghost"
            size="small"
            onClick={() => onMarkRead(notification.id)}
            style={{ marginTop: 4, marginLeft: -10 }}
          >
            Mark as read
          </Button>
        )}
      </div>
      <time className={styles.itemTime} dateTime={notification.createdAt}>
        {formatRelativeTime(notification.createdAt, now)}
      </time>
    </li>
  );
}
