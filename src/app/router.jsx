import { Suspense } from 'react';
import { createBrowserRouter, createMemoryRouter, Navigate, Outlet } from 'react-router-dom';
import { AdminPage } from '@/features/admin';
import { LoginPage, ProfilePage, RequireAuth, RequirePermission } from '@/features/auth';
import { DashboardPage } from '@/features/dashboard';
import { ItemBankPage } from '@/features/item-bank';
import { NotificationsPage } from '@/features/notifications';
import { ResponseLogPage } from '@/features/response-log';
import { SettingsPage } from '@/features/settings';
import { StudentOverview, StudentPage, StudentSessions, StudentsPage, StudentWellbeing } from '@/features/students';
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
const Students = lazyPage(StudentsPage);
const Student = lazyPage(StudentPage);
const Overview = lazyPage(StudentOverview);
const Sessions = lazyPage(StudentSessions);
const Wellbeing = lazyPage(StudentWellbeing);

/** A page only for roles that hold the permission. */
const only = (permission, page) => <RequirePermission permission={permission}>{page}</RequirePermission>;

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
          { path: 'responses', element: only('responses:view', <ResponseLog />) },
          {
            // Three levels of layout: the app bar, the list with its filters, the student with their tabs.
            path: 'students',
            element: only('students:view', <Students />),
            children: [
              {
                path: ':studentId',
                element: <Student />,
                children: [
                  { index: true, element: <Overview /> },
                  { path: 'sessions', element: <Sessions /> },
                  { path: 'wellbeing', element: only('students:wellbeing', <Wellbeing />) },
                ],
              },
            ],
          },
          { path: 'notifications', element: <Notifications /> },
          { path: 'profile', element: <Profile /> },
          { path: 'settings', element: <Settings /> },
          { path: 'admin', element: only('users:manage', <Admin />) },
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
  students: Students,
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
