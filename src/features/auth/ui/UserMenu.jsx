import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useAppDispatch } from '@/shared/lib';
import { Button } from '@/shared/ui';
import { logout, selectCurrentUser } from '../model/authSlice';
import { initials } from './initials';
import styles from './auth.module.css';

export function UserMenu() {
  const dispatch = useAppDispatch();
  const user = useSelector(selectCurrentUser);
  if (!user) return null;
  return (
    <div className={styles.userMenu}>
      <Link to="/profile" className={styles.userChip}>
        <span className={styles.avatarSmall} aria-hidden="true">
          {initials(user.name)}
        </span>
        <span className={styles.userName}>{user.name}</span>
      </Link>
      <Button variant="ghost" size="small" onClick={() => dispatch(logout())}>
        Sign out
      </Button>
    </div>
  );
}
