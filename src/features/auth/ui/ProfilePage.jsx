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
      <PageHeader eyebrow="Profile" title={user.name} subtitle="Your details as colleagues see them." />
      <div className={styles.profileGrid}>
        <div className={styles.identity}>
          <div className={styles.avatar} aria-hidden="true">
            {initials(user.name)}
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>Job title</dt>
              <dd>{user.jobTitle}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>
                <Badge tone="info">{user.role}</Badge>
              </dd>
            </div>
          </dl>
        </div>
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
