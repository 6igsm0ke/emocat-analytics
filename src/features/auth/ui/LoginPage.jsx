import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { useDocumentTitle } from '@/shared/hooks';
import { useAppDispatch } from '@/shared/lib';
import { Cat, Logo } from '@/shared/ui';
import { login, loginErrorCleared, selectLoginState, selectSessionStatus } from '../model/authSlice';
import { LoginForm } from './LoginForm';
import styles from './auth.module.css';

const POINTS = [
  { icon: 'curve', title: 'Items with IRT parameters', text: 'Every item carries its 3PL a, b, c and its curves.' },
  { icon: 'pulse', title: 'How students feel', text: 'A short self-report before and after each test.' },
  { icon: 'lock', title: 'Class-level only', text: 'Teachers see aggregates, never one child’s emotions.' },
];

const ICONS = {
  curve: <path d="M3 18c5 0 6-2 9-7s4-6 9-6" />,
  pulse: <path d="M3 12h4l2-5 4 10 2-5h6" />,
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
};

/** A small card on the side panel: one item's characteristic curve P(θ), the way the item bank draws it. */
function CurveCard() {
  return (
    <div className={styles.curveCard} aria-hidden="true">
      <div className={styles.curveHead}>
        <span>Item 14 · Algebra</span>
        <span className={styles.curveChip}>Active</span>
      </div>
      <svg viewBox="0 0 260 120" className={styles.curveSvg}>
        <defs>
          <linearGradient id="login-curve" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[20, 50, 80].map((y) => (
          <line key={y} x1="0" x2="260" y1={y} y2={y} stroke="var(--line)" />
        ))}
        <path d="M0 100 C70 100 90 96 120 62 S170 22 260 20 L260 110 L0 110 Z" fill="url(#login-curve)" />
        <path
          d="M0 100 C70 100 90 96 120 62 S170 22 260 20"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line x1="124" x2="124" y1="10" y2="110" stroke="var(--faint)" strokeDasharray="4 4" />
        <circle cx="124" cy="58" r="6" fill="var(--surface)" stroke="var(--accent)" strokeWidth="3" />
        <line x1="0" x2="260" y1="110" y2="110" stroke="var(--line-strong)" />
      </svg>
      <div className={styles.curveFoot}>
        <span>θ −3</span>
        <span>b = +0.12</span>
        <span>+3</span>
      </div>
    </div>
  );
}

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
    <main className={styles.authScreen}>
      <div className={styles.authCard}>
        <aside className={styles.panel}>
          <span className={styles.glow} aria-hidden="true" />
          <Cat pose="wave" width={116} className={styles.panelCat} />
          <div className={styles.panelText}>
            <span className={styles.eyebrow}>EmoCAT</span>
            <b className={styles.panelTitle}>Adaptive tests that notice how students feel</b>
            <span className={styles.panelLead}>
              Ability estimates θ, the item bank and students’ emotional state, for one school in one place.
            </span>
          </div>
          <CurveCard />
          <ul className={styles.points}>
            {POINTS.map((point) => (
              <li key={point.title} className={styles.point}>
                <span className={styles.pointIcon} aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {ICONS[point.icon]}
                  </svg>
                </span>
                <span className={styles.pointText}>
                  <b>{point.title}</b>
                  <span>{point.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </aside>
        <div className={styles.formSide}>
          <div className={styles.formInner}>
            <span className={styles.formLogo}>
              <Logo size={40} />
            </span>
            <div className={styles.titleBlock}>
              <h1 className={styles.authTitle}>Welcome back</h1>
              <p className={styles.authLead}>Sign in to see your classes’ results and the item bank.</p>
            </div>
            <LoginForm
              onSubmit={(credentials) => dispatch(login(credentials))}
              isSubmitting={status === 'loading'}
              error={error}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
