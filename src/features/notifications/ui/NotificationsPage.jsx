import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useDocumentTitle } from '@/shared/hooks';
import { useAppDispatch, useClock } from '@/shared/lib';
import { AsyncView, Button, EmptyState, PageHeader } from '@/shared/ui';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  selectAllNotifications,
  selectNotificationsRequest,
  selectUnreadCount,
} from '../model/notificationsSlice';
import { NotificationItem } from './NotificationItem';
import styles from './notifications.module.css';

export default function NotificationsPage() {
  useDocumentTitle('Notifications');
  const dispatch = useAppDispatch();
  const clock = useClock();
  const items = useSelector(selectAllNotifications);
  const unread = useSelector(selectUnreadCount);
  const request = useSelector(selectNotificationsRequest);
  const load = useCallback(() => dispatch(fetchNotifications()), [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        subtitle={unread === 0 ? 'Everything is read.' : `${unread} unread`}
        actions={
          <Button variant="secondary" disabled={unread === 0} onClick={() => dispatch(markAllNotificationsRead())}>
            Mark all as read
          </Button>
        }
      />
      <AsyncView status={request.status} error={request.error} onRetry={load} hasData={items.length > 0}>
        {items.length === 0 ? (
          <EmptyState title="No notifications yet" mascot="sleep" />
        ) : (
          <ul className={`${styles.list} ${styles.pageList}`}>
            {items.map((n) => (
              <NotificationItem
                key={n.id}
                notification={n}
                now={clock.now()}
                onMarkRead={(id) => dispatch(markNotificationRead(id))}
              />
            ))}
          </ul>
        )}
      </AsyncView>
    </div>
  );
}
