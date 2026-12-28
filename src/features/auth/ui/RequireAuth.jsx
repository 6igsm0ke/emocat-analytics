import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from '@/shared/ui';
import { selectSessionStatus } from '../model/authSlice';

/** Route guard: waits for session restore, then either renders children or redirects to /login. */
export function RequireAuth({ children }) {
  const session = useSelector(selectSessionStatus);
  const location = useLocation();

  if (session === 'unknown') return <Spinner label="Restoring session…" />;
  if (session === 'anonymous') return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <>{children}</>;
}
