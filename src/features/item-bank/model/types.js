export const ITEM_STATUSES = [
  { value: 'draft', label: 'Draft', hint: 'written, not yet shown to students' },
  { value: 'pilot', label: 'Pilot', hint: 'collecting responses for calibration' },
  { value: 'active', label: 'Active', hint: 'used by the adaptive test' },
  { value: 'retired', label: 'Retired', hint: 'no longer administered' },
];

export const DIFFICULTY_BANDS = [
  { value: 'easy', label: 'Easy (b < −0.5)' },
  { value: 'medium', label: 'Medium (−0.5 ≤ b ≤ 0.5)' },
  { value: 'hard', label: 'Hard (b > 0.5)' },
];

export const statusLabel = (status) => ITEM_STATUSES.find((s) => s.value === status)?.label ?? status;
