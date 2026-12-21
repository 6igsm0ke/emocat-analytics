import { lazy, Suspense } from 'react';
import { createBrowserRouter, createMemoryRouter, Navigate, Outlet } from 'react-router-dom';
import { AdminPage } from '@/features/admin';
import { LoginPage, ProfilePage, RequireAuth, RequireRole } from '@/features/auth';
import { DashboardPage } from '@/features/dashboard';
import { ItemBankPage } from '@/features/item-bank';
import { NotificationsPage } from '@/features/notifications';
import { ResponseLogPage } from '@/features/response-log';
import { SettingsPage } from '@/features/settings';
import { Spinner } from '@/shared/ui';
import { AppLayout } from './layout/AppLayout';
import { NotFound } from './layout/NotFound';

// Every feature page is its own chunk, loaded on first visit.
const Login = lazy(LoginPage);
const Dashboard = lazy(DashboardPage);
const ItemBank = lazy(ItemBankPage);
const ResponseLog = lazy(ResponseLogPage);
const Notifications = lazy(NotificationsPage);
const Profile = lazy(ProfilePage);
const Settings = lazy(SettingsPage);
const Admin = lazy(AdminPage);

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

export const createAppRouter = () => createBrowserRouter(routes);
export const createTestRouter = (initialPath) => createMemoryRouter(routes, { initialEntries: [initialPath] });
