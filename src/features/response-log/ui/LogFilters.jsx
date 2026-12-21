import { memo } from 'react';
import { SelectField, TextField } from '@/shared/ui';
import { OUTCOMES } from '../model/types';
import styles from './responseLog.module.css';

export const LogFilters = memo(function LogFilters({ filters, subjects, onChange }) {
  return (
    <div className={styles.toolbar}>
      <TextField
        label="Search answers"
        placeholder="Item, topic, class or session"
        value={filters.search}
        onChange={(e) => onChange({ search: e.target.value })}
      />
      <SelectField
        label="Subject"
        value={filters.subject}
        onChange={(e) => onChange({ subject: e.target.value })}
        options={[{ value: 'all', label: 'All subjects' }, ...subjects.map((s) => ({ value: s, label: s }))]}
      />
      <SelectField
        label="Answer"
        value={filters.outcome}
        onChange={(e) => onChange({ outcome: e.target.value })}
        options={OUTCOMES}
      />
    </div>
  );
});
