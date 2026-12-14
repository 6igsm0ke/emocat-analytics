import { useState } from 'react';
import { Button, TextField } from '@/shared/ui';
import styles from './auth.module.css';

/** Presenter for editing the profile. Parent remounts it via `key` when the user changes. */
export function ProfileForm({ user, onSave, isSaving, error, saved }) {
  const [name, setName] = useState(user.name);
  const [jobTitle, setJobTitle] = useState(user.jobTitle);
  const nameError = name.trim().length < 2 ? 'Name must be at least 2 characters.' : undefined;
  const dirty = name !== user.name || jobTitle !== user.jobTitle;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (nameError) return;
    onSave({ name: name.trim(), jobTitle: jobTitle.trim() });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <TextField label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={nameError} />
      <TextField label="Job title" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
      <TextField label="Email" value={user.email} disabled readOnly />
      {error && (
        <div className={styles.formError} role="alert">
          {error}
        </div>
      )}
      {saved && !dirty && <span className={styles.formSuccess}>Profile saved.</span>}
      <div>
        <Button type="submit" disabled={!dirty || isSaving || Boolean(nameError)}>
          {isSaving ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
