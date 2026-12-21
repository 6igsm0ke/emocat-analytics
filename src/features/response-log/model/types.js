/**
 * One answer given by an anonymous test session, with the 3PL parameters of the item.
 * There is no student name and no emotional data here: the log is for calibrating items.
 *
 * @typedef {object} ResponseRecord
 * @property {string} id
 * @property {string} session anonymous session code, e.g. "S-0042"
 * @property {string} className
 * @property {string} itemId
 * @property {string} stem
 * @property {string} topic
 * @property {string} subject
 * @property {{ a: number, b: number, c: number }} irt
 * @property {number} theta ability estimate when the item was given
 * @property {boolean} correct
 * @property {number} seconds response time
 * @property {string} answeredAt ISO time
 *
 * @typedef {{ search: string, subject: string, outcome: 'all' | 'correct' | 'wrong' | 'misfit' }} LogFilters
 * @typedef {{ column: string, direction: 'asc' | 'desc' }} LogSort
 */

/** Table columns in display order; `numeric` ones are right-aligned. */
export const COLUMNS = [
  { id: 'answeredAt', label: 'Date' },
  { id: 'session', label: 'Session' },
  { id: 'className', label: 'Class' },
  { id: 'stem', label: 'Item' },
  { id: 'theta', label: 'θ', numeric: true },
  { id: 'b', label: 'b', numeric: true },
  { id: 'probability', label: 'P(correct)', numeric: true },
  { id: 'correct', label: 'Answer' },
  { id: 'residual', label: 'z', numeric: true },
  { id: 'seconds', label: 'Time, s', numeric: true },
];

export const OUTCOMES = [
  { value: 'all', label: 'All answers' },
  { value: 'correct', label: 'Correct' },
  { value: 'wrong', label: 'Wrong' },
  { value: 'misfit', label: 'Unexpected (|z| > 2)' },
];

/** An answer whose standardised residual is beyond ±2 surprises the model. */
export const MISFIT_Z = 2;
