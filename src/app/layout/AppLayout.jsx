import { Suspense } from 'react';
import { useSelector } from 'react-redux';
import { NavLink, Outlet } from 'react-router-dom';
import { UserMenu } from '@/features/auth';
import { NotificationBell, selectUnreadCount } from '@/features/notifications';
import { selectPollIntervalMs } from '@/features/settings';
import { env } from '@/shared/config/env';
import { Spinner } from '@/shared/ui';
import styles from './layout.module.css';

const NAV = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/items', label: 'Item bank' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/settings', label: 'Settings' },
];

/** Application shell. It composes widgets from several features without them knowing about each other. */
export function AppLayout() {
  const unread = useSelector(selectUnreadCount);
  const pollIntervalMs = useSelector(selectPollIntervalMs);

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <img src="/favicon.svg" alt="" />
          EmoCAT
        </div>
        <nav className={styles.nav} aria-label="Main">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
            >
              {item.label}
              {item.to === '/notifications' && unread > 0 && <span className={styles.navCount}>{unread}</span>}
            </NavLink>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>{env.useMocks ? 'Running on the mock API' : 'Connected to API'}</div>
      </aside>
      <div className={styles.main}>
        <header className={styles.topbar}>
          <NotificationBell pollIntervalMs={pollIntervalMs} />
          <UserMenu />
        </header>
        <main className={styles.content}>
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
