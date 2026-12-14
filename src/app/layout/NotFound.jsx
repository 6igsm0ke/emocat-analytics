import { Link } from 'react-router-dom';
import { EmptyState } from '@/shared/ui';

export function NotFound() {
  return (
    <EmptyState title="Page not found">
      <Link to="/dashboard">Back to the dashboard</Link>
    </EmptyState>
  );
}
