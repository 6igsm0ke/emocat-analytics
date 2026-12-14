import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { useDocumentTitle } from '@/shared/hooks';
import { useAppDispatch } from '@/shared/lib';
import { Card } from '@/shared/ui';
import { login, loginErrorCleared, selectLoginState, selectSessionStatus } from '../model/authSlice';
import { LoginForm } from './LoginForm';
import styles from './auth.module.css';

/** Container: connects the LoginForm presenter to the store and routing. */
export default function LoginPage() {
  useDocumentTitle('Sign in');
  const dispatch = useAppDispatch();
  const location = useLocation();
  const session = useSelector(selectSessionStatus);
  const { status, error } = useSelector(selectLoginState);

  useEffect(
    () => () => {
      dispatch(loginErrorCleared());
    },
    [dispatch],
  );

  if (session === 'authenticated') {
    const from = location.state?.from ?? '/dashboard';
    return <Navigate to={from} replace />;
  }

  return (
    <main className={styles.loginScreen}>
      <Card className={styles.loginCard}>
        <div className={styles.brand}>
          <img src="/favicon.svg" alt="" className={styles.brandMark} />
          EmoCAT
        </div>
        <p className={styles.muted} style={{ marginBottom: 20 }}>
          Adaptive, emotion-aware assessment analytics for schools.
        </p>
        <LoginForm onSubmit={(credentials) => dispatch(login(credentials))} isSubmitting={status === 'loading'} error={error} />
      </Card>
    </main>
  );
}
