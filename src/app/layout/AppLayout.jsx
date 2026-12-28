import { Suspense } from 'react';
import { useSelector } from 'react-redux';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { selectPermissions, UserMenu } from '@/features/auth';
import { NotificationBell, selectUnreadCount } from '@/features/notifications';
import { selectPollIntervalMs } from '@/features/settings';
import { env } from '@/shared/config/env';
import { AccessProvider } from '@/shared/lib';
import { Logo, Spinner } from '@/shared/ui';
import styles from './layout.module.css';

const NAV = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/items', label: 'Item bank' },
  { to: '/students', label: 'Students', permission: 'students:view' },
  { to: '/responses', label: 'Responses', permission: 'responses:view' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/settings', label: 'Settings' },
  { to: '/admin', label: 'Admin', permission: 'users:manage' },
];

/** Application shell. It composes widgets from several features without them knowing about each other. */
export function AppLayout() {
  const unread = useSelector(selectUnreadCount);
  const pollIntervalMs = useSelector(selectPollIntervalMs);
  const permissions = useSelector(selectPermissions);
  const nav = NAV.filter((item) => !item.permission || permissions.includes(item.permission));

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
        <AccessProvider permissions={permissions}>
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </AccessProvider>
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
