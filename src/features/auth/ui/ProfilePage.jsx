import { useSelector } from 'react-redux';
import { useDocumentTitle } from '@/shared/hooks';
import { useAppDispatch } from '@/shared/lib';
import { Badge, Card, PageHeader } from '@/shared/ui';
import { selectCurrentUser, selectProfileUpdateState, updateProfile } from '../model/authSlice';
import { initials } from './initials';
import { ProfileForm } from './ProfileForm';
import styles from './auth.module.css';

export default function ProfilePage() {
  useDocumentTitle('Profile');
  const dispatch = useAppDispatch();
  const user = useSelector(selectCurrentUser);
  const { status, error } = useSelector(selectProfileUpdateState);
  if (!user) return null;

  return (
    <>
      <PageHeader title="Profile" subtitle="Your details as colleagues see them." />
      <div className={styles.profileGrid}>
        <Card>
          <div className={styles.avatar} aria-hidden="true">
            {initials(user.name)}
          </div>
          <h2 style={{ fontSize: 18 }}>{user.name}</h2>
          <p className={styles.muted}>{user.jobTitle}</p>
          <p className={styles.muted}>{user.email}</p>
          <div style={{ marginTop: 12 }}>
            <Badge tone="info">{user.role}</Badge>
          </div>
        </Card>
        <Card title="Edit profile">
          <ProfileForm
            key={`${user.name}|${user.jobTitle}`}
            user={user}
            onSave={(update) => dispatch(updateProfile(update))}
            isSaving={status === 'loading'}
            error={status === 'failed' ? error : null}
            saved={status === 'succeeded'}
          />
        </Card>
      </div>
    </>
  );
}
