import { useState } from 'react';
import { Button, SelectField, TextField } from '@/shared/ui';
import styles from './itemBank.module.css';

const ESTIMATES = [
  { value: 'easy', label: 'Easy (b ≈ −1)' },
  { value: 'medium', label: 'Medium (b ≈ 0)' },
  { value: 'hard', label: 'Hard (b ≈ +1)' },
];

/** Presenter: a new item starts as a draft with the author's difficulty estimate; calibration refines it later. */
export function NewItemForm({ subjectId, onCreate }) {
  const [stem, setStem] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [submitting, setSubmitting] = useState(false);
  const valid = stem.trim().length >= 5 && topic.trim().length >= 2;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!valid) return;
    setSubmitting(true);
    const created = await onCreate({ subjectId, stem: stem.trim(), topic: topic.trim(), difficulty });
    setSubmitting(false);
    if (created) {
      setStem('');
      setTopic('');
    }
  };

  return (
    <form className={styles.newItem} onSubmit={handleSubmit} aria-label="Add a new item">
      <TextField label="New item" placeholder="Question text" value={stem} onChange={(e) => setStem(e.target.value)} />
      <TextField label="Topic" placeholder="e.g. Fractions" value={topic} onChange={(e) => setTopic(e.target.value)} />
      <SelectField
        label="Estimated difficulty"
        value={difficulty}
        onChange={(e) => setDifficulty(e.target.value)}
        options={ESTIMATES}
      />
      <Button type="submit" disabled={submitting || !valid}>
        {submitting ? 'Adding…' : 'Add draft'}
      </Button>
      <p className={styles.newItemHint}>A new item starts as a draft. Its parameters are re-estimated once it has pilot responses.</p>
    </form>
  );
}
