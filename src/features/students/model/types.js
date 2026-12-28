/**
 * @typedef {{ id: string, name: string, className: string, theta: number }} StudentRow
 * @typedef {{ items: StudentRow[], total: number, classes: { id: string, name: string }[] }} StudentsPageData
 * @typedef {{ completedAt: string, theta: number, testLength: number }} TestSession newest first
 * @typedef {StudentRow & { classTheta: number, sessions: TestSession[] }} StudentProfile
 * @typedef {'calm' | 'neutral' | 'anxious'} Emotion
 * @typedef {{ completedAt: string, before: Emotion, after: Emotion }} WellbeingRecord
 */

export const LEVELS = [
  { value: 'low', label: 'Low (θ < −0.5)' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High (θ > 0.5)' },
];

export const SORTS = [
  { value: 'name', label: 'Name' },
  { value: 'theta-desc', label: 'Highest θ first' },
  { value: 'theta-asc', label: 'Lowest θ first' },
];

export const PAGE_SIZE = 10;

export const signed = (x) => `${x < 0 ? '−' : '+'}${Math.abs(x).toFixed(2)}`;
