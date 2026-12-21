import { formatDate } from '@/shared/lib';
import { MISFIT_Z } from './types';

/** 3PL probability of a correct answer: P(θ) = c + (1 − c) / (1 + e^(−a(θ − b))). */
export function probability({ theta, irt }) {
  return irt.c + (1 - irt.c) / (1 + Math.exp(-irt.a * (theta - irt.b)));
}

/** Standardised residual z = (x − P) / √(P(1 − P)): how much the answer surprises the model. */
export function residual(response, p = probability(response)) {
  return ((response.correct ? 1 : 0) - p) / Math.sqrt(p * (1 - p));
}

/**
 * Everything a row needs that depends on the answer alone. Worked out once per download instead of
 * on every render, comparison and keystroke; the price is about five extra fields per row in memory.
 */
export function toRows(responses) {
  return responses.map((response) => {
    const p = probability(response);
    return {
      ...response,
      b: response.irt.b,
      probability: p,
      residual: residual(response, p),
      date: formatDate(response.answeredAt),
      searchText: `${response.stem} ${response.topic} ${response.session} ${response.className}`.toLowerCase(),
    };
  });
}

const collator = new Intl.Collator('en');

export function sortRows(rows, { column, direction }) {
  const sign = direction === 'asc' ? 1 : -1;
  // ISO dates and session codes sort correctly as plain strings, which is far cheaper than a collator.
  const compareText = column === 'stem' ? collator.compare : (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  return [...rows].sort((x, y) => {
    const a = x[column];
    const b = y[column];
    return sign * (typeof a === 'string' ? compareText(a, b) : a - b);
  });
}

const OUTCOME_TESTS = {
  all: () => true,
  correct: (row) => row.correct,
  wrong: (row) => !row.correct,
  misfit: (row) => Math.abs(row.residual) > MISFIT_Z,
};

/** Keeps the order of `rows`, so a sorted list can be filtered without sorting it again. */
export function filterRows(rows, { search, subject, outcome }) {
  const needle = search.trim().toLowerCase();
  const matches = OUTCOME_TESTS[outcome];
  return rows.filter(
    (row) => (subject === 'all' || row.subject === subject) && matches(row) && (needle === '' || row.searchText.includes(needle)),
  );
}

export function summarise(rows) {
  const n = rows.length;
  if (n === 0) return { total: 0, observed: 0, expected: 0, medianSeconds: 0, misfits: 0 };
  const seconds = new Float64Array(n);
  let correct = 0;
  let expected = 0;
  let misfits = 0;
  rows.forEach((row, i) => {
    seconds[i] = row.seconds;
    expected += row.probability;
    if (row.correct) correct += 1;
    if (Math.abs(row.residual) > MISFIT_Z) misfits += 1;
  });
  seconds.sort();
  return { total: n, observed: correct / n, expected: expected / n, medianSeconds: seconds[Math.floor(n / 2)], misfits };
}

/** Fit of every item in one pass: observed and expected share of correct answers, and outfit = mean z². */
export function itemFit(rows) {
  const totals = new Map();
  for (const row of rows) {
    let t = totals.get(row.itemId);
    if (!t) totals.set(row.itemId, (t = { stem: row.stem, responses: 0, correct: 0, expected: 0, squares: 0 }));
    t.responses += 1;
    t.correct += row.correct ? 1 : 0;
    t.expected += row.probability;
    t.squares += row.residual ** 2;
  }
  return [...totals]
    .map(([itemId, t]) => ({
      itemId,
      stem: t.stem,
      responses: t.responses,
      observed: t.correct / t.responses,
      expected: t.expected / t.responses,
      outfit: t.squares / t.responses,
    }))
    .sort((x, y) => Math.abs(y.observed - y.expected) - Math.abs(x.observed - x.expected));
}
