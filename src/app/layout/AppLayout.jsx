import { Suspense } from 'react';
import { useSelector } from 'react-redux';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { selectIsAdmin, UserMenu } from '@/features/auth';
import { NotificationBell, selectUnreadCount } from '@/features/notifications';
import { selectPollIntervalMs } from '@/features/settings';
import { env } from '@/shared/config/env';
import { Logo, Spinner } from '@/shared/ui';
import styles from './layout.module.css';

const NAV = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/items', label: 'Item bank' },
  { to: '/responses', label: 'Responses' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/settings', label: 'Settings' },
  { to: '/admin', label: 'Admin', adminOnly: true },
];

/** Application shell. It composes widgets from several features without them knowing about each other. */
export function AppLayout() {
  const unread = useSelector(selectUnreadCount);
  const pollIntervalMs = useSelector(selectPollIntervalMs);
  const isAdmin = useSelector(selectIsAdmin);
  const nav = NAV.filter((item) => !item.adminOnly || isAdmin);

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <div className={styles.bar}>
          <Link to="/dashboard" className={styles.brand}>
            <Logo />
            EmoCAT
          </Link>
          <nav className={styles.nav} aria-label="Main">
            {nav.map((item) => (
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
          <div className={styles.tools}>
            <NotificationBell pollIntervalMs={pollIntervalMs} />
            <UserMenu />
          </div>
        </div>
      </header>
      <main className={styles.content}>
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span className={styles.footerDot} aria-hidden="true" />
          {env.useMocks ? 'Running on the mock API' : 'Connected to API'}
        </div>
      </footer>
    </div>
  );
}
