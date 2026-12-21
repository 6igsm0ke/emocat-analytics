import { Suspense } from 'react';
import { createBrowserRouter, createMemoryRouter, Navigate, Outlet } from 'react-router-dom';
import { AdminPage } from '@/features/admin';
import { LoginPage, ProfilePage, RequireAuth, RequireRole } from '@/features/auth';
import { DashboardPage } from '@/features/dashboard';
import { ItemBankPage } from '@/features/item-bank';
import { NotificationsPage } from '@/features/notifications';
import { ResponseLogPage } from '@/features/response-log';
import { SettingsPage } from '@/features/settings';
import { Spinner } from '@/shared/ui';
import { lazyPage } from './lazyPage';
import { AppLayout } from './layout/AppLayout';
import { NotFound } from './layout/NotFound';

// Every feature page is its own chunk, loaded on first visit.
const Login = lazyPage(LoginPage);
const Dashboard = lazyPage(DashboardPage);
const ItemBank = lazyPage(ItemBankPage);
const ResponseLog = lazyPage(ResponseLogPage);
const Notifications = lazyPage(NotificationsPage);
const Profile = lazyPage(ProfilePage);
const Settings = lazyPage(SettingsPage);
const Admin = lazyPage(AdminPage);

export const routes = [
  {
    element: (
      <Suspense fallback={<Spinner />}>
        <Outlet />
      </Suspense>
    ),
    children: [
      { path: '/login', element: <Login /> },
      {
        path: '/',
        element: (
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: <Dashboard /> },
          { path: 'items/:subjectId?', element: <ItemBank /> },
          { path: 'responses', element: <ResponseLog /> },
          { path: 'notifications', element: <Notifications /> },
          { path: 'profile', element: <Profile /> },
          { path: 'settings', element: <Settings /> },
          {
            path: 'admin',
            // The guard renders first, so a teacher never even downloads the admin chunk.
            element: (
              <RequireRole role="admin">
                <Admin />
              </RequireRole>
            ),
          },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
];

/** The first segment of the address → its page. Admin is left out: a teacher must not download it. */
const FIRST_PAGES = {
  login: Login,
  dashboard: Dashboard,
  items: ItemBank,
  responses: ResponseLog,
  notifications: Notifications,
  profile: Profile,
  settings: Settings,
};

/**
 * Starts downloading the first page's code before React renders. Without it a lazy page is a waterfall: the browser
 * learns that it needs the page only after the core has been downloaded and run.
 */
export function preloadPage(pathname, { signedIn }) {
  const page = signedIn ? FIRST_PAGES[pathname.split('/')[1] || 'dashboard'] : Login;
  page?.preload();
}

export const createAppRouter = () => createBrowserRouter(routes);
export const createTestRouter = (initialPath) => createMemoryRouter(routes, { initialEntries: [initialPath] });
