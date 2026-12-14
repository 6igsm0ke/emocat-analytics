import { lazy, Suspense } from 'react';
import { createBrowserRouter, createMemoryRouter, Navigate, Outlet } from 'react-router-dom';
import { LoginPage, ProfilePage, RequireAuth } from '@/features/auth';
import { DashboardPage } from '@/features/dashboard';
import { ItemBankPage } from '@/features/item-bank';
import { NotificationsPage } from '@/features/notifications';
import { SettingsPage } from '@/features/settings';
import { Spinner } from '@/shared/ui';
import { AppLayout } from './layout/AppLayout';
import { NotFound } from './layout/NotFound';

// Every feature page is its own chunk, loaded on first visit.
const Login = lazy(LoginPage);
const Dashboard = lazy(DashboardPage);
const ItemBank = lazy(ItemBankPage);
const Notifications = lazy(NotificationsPage);
const Profile = lazy(ProfilePage);
const Settings = lazy(SettingsPage);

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
          { path: 'notifications', element: <Notifications /> },
          { path: 'profile', element: <Profile /> },
          { path: 'settings', element: <Settings /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes);
export const createTestRouter = (initialPath) => createMemoryRouter(routes, { initialEntries: [initialPath] });
