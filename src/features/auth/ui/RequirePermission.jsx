import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/shared/ui';
import { selectPermissions } from '../model/authSlice';
import { audienceOf } from '../model/permissions';
import styles from './auth.module.css';

/**
 * Guard for a part of the signed-in app. It does not redirect: the user stays on the address they opened and sees
 * why it is closed to them. The children do not render, so their code and data are never requested.
 */
export function RequirePermission({ permission, children }) {
  const allowed = useSelector(selectPermissions).includes(permission);
  if (allowed) return <>{children}</>;
  return (
    <div className={styles.noAccess}>
      <EmptyState title={`${audienceOf(permission)} only`} mascot="think">
        <p>Your account cannot open this page. If you need it for your work, ask your school administrator.</p>
        <Link to="/dashboard">← Back to the dashboard</Link>
      </EmptyState>
    </div>
  );
}
