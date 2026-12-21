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
import { AppLayout } from './layout/AppLayout';
import { NotFound } from './layout/NotFound';

// Starting point of the performance work: every page is part of the first download.
const Login = LoginPage;
const Dashboard = DashboardPage;
const ItemBank = ItemBankPage;
const ResponseLog = ResponseLogPage;
const Notifications = NotificationsPage;
const Profile = ProfilePage;
const Settings = SettingsPage;
const Admin = AdminPage;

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
