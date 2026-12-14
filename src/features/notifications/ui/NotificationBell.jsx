import { useCallback, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useInterval, useOnClickOutside } from '@/shared/hooks';
import { useAppDispatch, useClock } from '@/shared/lib';
import { Button, EmptyState } from '@/shared/ui';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  selectAllNotifications,
  selectUnreadCount,
} from '../model/notificationsSlice';
import { NotificationItem } from './NotificationItem';
import styles from './notifications.module.css';

/**
 * Lives in the app header and updates live while the user works in other features,
 * because it reads the shared store rather than talking to those features.
 */
export function NotificationBell({ pollIntervalMs }) {
  const dispatch = useAppDispatch();
  const clock = useClock();
  const items = useSelector(selectAllNotifications);
  const unread = useSelector(selectUnreadCount);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const close = useCallback(() => setOpen(false), []);
  useOnClickOutside(ref, close, open);
  useInterval(() => dispatch(fetchNotifications()), pollIntervalMs);

  return (
    <div className={styles.bellWrap} ref={ref}>
      <button
        type="button"
        className={styles.bell}
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
        {unread > 0 && <span className={styles.count}>{unread > 99 ? '99+' : unread}</span>}
      </button>
      {open && (
        <div className={styles.dropdown} role="dialog" aria-label="Recent notifications">
          <div className={styles.dropdownHeader}>
            <span>Notifications</span>
            <Button variant="ghost" size="small" disabled={unread === 0} onClick={() => dispatch(markAllNotificationsRead())}>
              Mark all read
            </Button>
          </div>
          {items.length === 0 ? (
            <EmptyState title="You're all caught up" mascot="sleep" />
          ) : (
            <ul className={styles.list}>
              {items.slice(0, 5).map((n) => (
                <NotificationItem
                  key={n.id}
                  notification={n}
                  now={clock.now()}
                  onMarkRead={(id) => dispatch(markNotificationRead(id))}
                />
              ))}
            </ul>
          )}
          <div className={styles.dropdownFooter}>
            <Link to="/notifications" onClick={close}>
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
