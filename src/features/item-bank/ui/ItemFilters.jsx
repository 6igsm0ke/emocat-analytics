import { SelectField, TextField } from '@/shared/ui';
import { DIFFICULTY_BANDS } from '../model/types';
import styles from './itemBank.module.css';

export function ItemFilters({ search, difficulty, onSearchChange, onDifficultyChange }) {
  return (
    <div className={styles.toolbar}>
      <TextField
        label="Search items"
        placeholder="Question text or topic"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <SelectField
        label="Difficulty"
        value={difficulty}
        onChange={(e) => onDifficultyChange(e.target.value)}
        options={[{ value: 'all', label: 'All difficulties' }, ...DIFFICULTY_BANDS]}
      />
    </div>
  );
}
