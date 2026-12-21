import { filterRows, itemFit, probability, residual, sortRows, summarise, toRows } from './responseStats';

const answer = (id, over = {}) => ({
  id,
  session: `S-000${id}`,
  className: '7A',
  itemId: 'i-1',
  stem: 'Solve 3x + 7 = 22',
  topic: 'Equations',
  subject: 'Mathematics',
  irt: { a: 1, b: 0, c: 0 },
  theta: 0,
  correct: true,
  seconds: 30,
  answeredAt: '2026-12-01T10:00:00.000Z',
  ...over,
});

const rows = toRows([
  answer(1, { seconds: 10 }),
  answer(2, { correct: false, theta: 3, seconds: 20, className: '8B' }),
  answer(3, {
    itemId: 'i-2',
    stem: 'area of a triangle',
    topic: 'Geometry',
    subject: 'Science',
    answeredAt: '2026-12-05T10:00:00.000Z',
  }),
]);
const ids = (list) => list.map((r) => r.id);
const ALL = { search: '', subject: 'all', outcome: 'all' };

describe('responseStats', () => {
  it('computes the 3PL probability and the standardised residual', () => {
    expect(probability({ theta: 0, irt: { a: 1, b: 0, c: 0.2 } })).toBeCloseTo(0.6);
    expect(residual({ theta: 0, irt: { a: 1, b: 0, c: 0 }, correct: true })).toBeCloseTo(1);
    expect(residual({ theta: 0, irt: { a: 1, b: 0, c: 0 }, correct: false })).toBeCloseTo(-1);
  });

  it('filters by text, subject and outcome and keeps the order', () => {
    expect(ids(filterRows(rows, { ...ALL, search: ' SOLVE ' }))).toEqual([1, 2]);
    expect(ids(filterRows(rows, { ...ALL, search: 's-0003' }))).toEqual([3]);
    expect(ids(filterRows(rows, { ...ALL, subject: 'Science' }))).toEqual([3]);
    expect(ids(filterRows(rows, { ...ALL, outcome: 'wrong' }))).toEqual([2]);
    expect(ids(filterRows(rows, { ...ALL, outcome: 'misfit' }))).toEqual([2]);
  });

  it('sorts text, dates, numbers and computed columns without touching the input', () => {
    expect(ids(sortRows(rows, { column: 'stem', direction: 'asc' }))).toEqual([3, 1, 2]);
    expect(ids(sortRows(rows, { column: 'answeredAt', direction: 'desc' }))[0]).toBe(3);
    expect(ids(sortRows(rows, { column: 'residual', direction: 'asc' }))[0]).toBe(2);
    expect(ids(rows)).toEqual([1, 2, 3]);
  });

  it('summarises the visible answers, also when there are none', () => {
    const summary = summarise(rows);
    expect(summary).toMatchObject({ total: 3, medianSeconds: 20, misfits: 1 });
    expect(summary.observed).toBeCloseTo(2 / 3);
    expect(summarise([])).toMatchObject({ total: 0, observed: 0 });
  });

  it('puts the item furthest from the model first', () => {
    const fit = itemFit(rows);
    expect(fit.map((f) => f.itemId)).toEqual(['i-2', 'i-1']);
    expect(fit[1]).toMatchObject({ responses: 2, observed: 0.5 });
  });
});
