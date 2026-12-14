import { Link } from 'react-router-dom';
import styles from './layout.module.css';

export function NotFound() {
  return (
    <div className={styles.notFound}>
      <span className={styles.notFoundCode} aria-hidden="true">
        404
      </span>
      <h1 className={styles.notFoundTitle}>Page not found</h1>
      <p>The address may be mistyped, or the page has moved.</p>
      <Link to="/dashboard">← Back to the dashboard</Link>
    </div>
  );
}
