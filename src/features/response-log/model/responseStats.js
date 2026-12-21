import { MISFIT_Z } from './types';

/** 3PL probability of a correct answer: P(θ) = c + (1 − c) / (1 + e^(−a(θ − b))). */
export function probability({ theta, irt }) {
  return irt.c + (1 - irt.c) / (1 + Math.exp(-irt.a * (theta - irt.b)));
}

/** Standardised residual z = (x − P) / √(P(1 − P)): how much the answer surprises the model. */
export function residual(response) {
  const p = probability(response);
  return ((response.correct ? 1 : 0) - p) / Math.sqrt(p * (1 - p));
}

function valueOf(response, column) {
  if (column === 'b') return response.irt.b;
  if (column === 'probability') return probability(response);
  if (column === 'residual') return residual(response);
  if (column === 'correct') return response.correct ? 1 : 0;
  return response[column];
}

export function filterResponses(responses, { search, subject, outcome }) {
  return responses.filter((r) => {
    const text = `${r.stem} ${r.topic} ${r.session} ${r.className}`.toLowerCase();
    if (!text.includes(search.trim().toLowerCase())) return false;
    if (subject !== 'all' && r.subject !== subject) return false;
    if (outcome === 'correct') return r.correct;
    if (outcome === 'wrong') return !r.correct;
    if (outcome === 'misfit') return Math.abs(residual(r)) > MISFIT_Z;
    return true;
  });
}

export function sortResponses(responses, { column, direction }) {
  const sign = direction === 'asc' ? 1 : -1;
  return [...responses].sort((x, y) => {
    const a = valueOf(x, column);
    const b = valueOf(y, column);
    return sign * (typeof a === 'string' ? a.localeCompare(b) : a - b);
  });
}

export function summarise(responses) {
  const n = responses.length;
  const seconds = responses.map((r) => r.seconds).sort((a, b) => a - b);
  return {
    total: n,
    observed: n === 0 ? 0 : responses.filter((r) => r.correct).length / n,
    expected: n === 0 ? 0 : responses.reduce((sum, r) => sum + probability(r), 0) / n,
    medianSeconds: n === 0 ? 0 : seconds[Math.floor(n / 2)],
    misfits: responses.filter((r) => Math.abs(residual(r)) > MISFIT_Z).length,
  };
}

/** Fit of every item: observed and expected share of correct answers, and outfit = mean z². */
export function itemFit(responses) {
  const ids = [...new Set(responses.map((r) => r.itemId))];
  return ids
    .map((itemId) => {
      const own = responses.filter((r) => r.itemId === itemId);
      return {
        itemId,
        stem: own[0].stem,
        responses: own.length,
        observed: own.filter((r) => r.correct).length / own.length,
        expected: own.reduce((sum, r) => sum + probability(r), 0) / own.length,
        outfit: own.reduce((sum, r) => sum + residual(r) ** 2, 0) / own.length,
      };
    })
    .sort((x, y) => Math.abs(y.observed - y.expected) - Math.abs(x.observed - x.expected));
}
