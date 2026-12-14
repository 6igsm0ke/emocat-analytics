import { useState } from 'react';
import { Button, SelectField, TextField } from '@/shared/ui';
import { ROLES } from '../model/types';
import styles from './admin.module.css';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Presenter: checks the obvious mistakes here; the server still has the last word (e.g. a taken email). */
export function InviteUserForm({ onInvite, onCancel, isSubmitting, error }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('teacher');
  const [touched, setTouched] = useState(false);

  const nameValid = name.trim().length >= 2;
  const emailValid = EMAIL.test(email.trim());

  const handleSubmit = (event) => {
    event.preventDefault();
    setTouched(true);
    if (!nameValid || !emailValid) return;
    onInvite({ name: name.trim(), email: email.trim(), role });
  };

  return (
    <form className={styles.invite} onSubmit={handleSubmit} aria-label="Invite a user" noValidate>
      <TextField
        label="Full name"
        autoComplete="off"
        autoFocus
        placeholder="e.g. Aigerim Bekova"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={touched && !nameValid ? 'Enter at least 2 characters.' : undefined}
      />
      <TextField
        label="Email"
        type="email"
        autoComplete="off"
        placeholder="name@emocat.dev"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={touched && !emailValid ? 'Enter a valid email address.' : undefined}
      />
      <SelectField label="Role" value={role} onChange={(e) => setRole(e.target.value)} options={ROLES} />
      {error && (
        <div className={styles.formError} role="alert">
          {error}
        </div>
      )}
      <div className={styles.inviteActions}>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Send invite'}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <p className={styles.inviteHint}>The account is active at once. In this demo every password is demo1234.</p>
      </div>
    </form>
  );
}
