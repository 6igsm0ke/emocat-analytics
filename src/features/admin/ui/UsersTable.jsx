import { formatRelativeTime } from '@/shared/lib';
import { Chevron } from '@/shared/ui';
import { ROLES } from '../model/types';
import styles from './admin.module.css';

/**
 * Presenter: one page of users. Role and status are saved on the server first,
 * so a row that is being saved is dimmed and locked until the answer arrives.
 */
export function UsersTable({ label = 'Users', users, pendingIds, now, onRoleChange, onActiveChange }) {
  return (
    <div className={styles.scroll}>
      <table className={styles.table} aria-label={label}>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Role</th>
            <th scope="col">Status</th>
            <th scope="col" className={styles.end}>
              Last active
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const pending = pendingIds.has(user.id);
            return (
              <tr key={user.id} className={pending ? styles.pending : undefined} aria-busy={pending || undefined}>
                <th scope="row">
                  <span className={styles.person}>
                    <span className={styles.personName}>{user.name}</span>
                    <span className={styles.personEmail}>{user.email}</span>
                  </span>
                </th>
                <td>
                  <span className={styles.selectWrap}>
                    <select
                      aria-label={`Role of ${user.name}`}
                      className={styles.select}
                      value={user.role}
                      disabled={pending}
                      onChange={(e) => onRoleChange(user.id, e.target.value)}
                    >
                      {ROLES.map((role) => (
                        <option key={role.value} value={role.value}>
                          {role.label}
                        </option>
                      ))}
                    </select>
                    <Chevron className={styles.chevron} />
                  </span>
                </td>
                <td>
                  <label className={styles.status}>
                    <input
                      type="checkbox"
                      role="switch"
                      className={styles.switch}
                      aria-label={`${user.name} is active`}
                      checked={user.active}
                      disabled={pending}
                      onChange={(e) => onActiveChange(user.id, e.target.checked)}
                    />
                    <span className={user.active ? styles.statusOn : styles.statusOff}>
                      {user.active ? 'Active' : 'Inactive'}
                    </span>
                  </label>
                </td>
                <td className={`${styles.end} ${styles.muted}`}>
                  {user.lastActiveAt ? (
                    <time dateTime={user.lastActiveAt}>{formatRelativeTime(user.lastActiveAt, now)}</time>
                  ) : (
                    'Never'
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
