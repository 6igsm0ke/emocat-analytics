import { memo } from 'react';
import styles from './responseLog.module.css';

const percent = (share) => `${(share * 100).toFixed(1)}%`;

/** Presenter: headline numbers of the answers that pass the filters. */
export const LogSummary = memo(function LogSummary({ summary, flagged }) {
  const items = [
    { id: 'total', label: 'Answers shown', value: summary.total.toLocaleString('en-GB') },
    { id: 'observed', label: 'Correct', value: percent(summary.observed) },
    { id: 'expected', label: 'Expected by the model', value: percent(summary.expected) },
    { id: 'misfits', label: 'Unexpected answers', value: summary.misfits.toLocaleString('en-GB') },
    { id: 'seconds', label: 'Median time', value: `${summary.medianSeconds} s` },
    { id: 'flagged', label: 'Flagged for review', value: String(flagged) },
  ];
  return (
    <dl className={styles.summary}>
      {items.map((item) => (
        <div key={item.id}>
          <dt>{item.label}</dt>
          <dd data-testid={`log-${item.id}`}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
});
