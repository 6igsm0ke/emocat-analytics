import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/shared/ui';
import { selectCurrentUser } from '../model/authSlice';
import styles from './auth.module.css';

const AUDIENCE = { admin: 'Administrators', psychologist: 'Psychologists', teacher: 'Teachers' };

/**
 * Role guard for a page inside the signed-in app. It does not redirect: the user stays on the
 * address they opened and sees why the page is closed to them. The server checks the role again.
 */
export function RequireRole({ role, children }) {
  const user = useSelector(selectCurrentUser);
  if (user?.role === role) return <>{children}</>;

  const audience = AUDIENCE[role] ?? 'Other roles';
  return (
    <div className={styles.noAccess}>
      <EmptyState title={`${audience} only`} mascot="think">
        <p>Your account cannot open this page. If you need it for your work, ask your school administrator.</p>
        <Link to="/dashboard">← Back to the dashboard</Link>
      </EmptyState>
    </div>
  );
}
