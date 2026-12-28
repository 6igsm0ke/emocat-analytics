import { useState } from 'react';
import { Button, PasswordField, TextField } from '@/shared/ui';
import styles from './auth.module.css';

/** Presenter: renders the form and validates input. Knows nothing about Redux or HTTP. */
export function LoginForm({ onSubmit, isSubmitting, error }) {
  const [email, setEmail] = useState('teacher@emocat.dev');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState(false);

  const emailError = touched && !/^\S+@\S+\.\S+$/.test(email) ? 'Enter a valid email address.' : undefined;
  const passwordError = touched && password.length < 6 ? 'Password must be at least 6 characters.' : undefined;

  const handleSubmit = (event) => {
    event.preventDefault();
    setTouched(true);
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 6) return;
    onSubmit({ email: email.trim(), password });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={emailError}
      />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={passwordError}
      />
      {error && (
        <div className={styles.formError} role="alert">
          {error}
        </div>
      )}
      <Button type="submit" className={styles.submit} disabled={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </Button>
      <p className={styles.hint}>
        Teacher: <strong>teacher@emocat.dev</strong> / <strong>demo1234</strong>
        <br />
        Manager: <strong>manager@emocat.dev</strong> / <strong>demo1234</strong>
        <br />
        Psychologist: <strong>madina.seitova@emocat.dev</strong> / <strong>demo1234</strong>
        <br />
        Admin: <strong>admin@emocat.dev</strong> / <strong>demo1234</strong>
      </p>
    </form>
  );
}
