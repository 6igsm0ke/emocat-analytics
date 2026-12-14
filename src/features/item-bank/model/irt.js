/**
 * 3PL item characteristic curve: probability that a student with ability θ answers correctly.
 *   P(θ) = c + (1 − c) / (1 + e^(−a(θ − b)))
 */
export function probabilityCorrect(theta, { a, b, c }) {
  return c + (1 - c) / (1 + Math.exp(-a * (theta - b)));
}

/**
 * 3PL item information: how precisely the item measures ability at θ.
 *   I(θ) = a² · ((1 − P) / P) · ((P − c) / (1 − c))²
 * The adaptive test picks the item with the highest I(θ) at the current ability estimate.
 */
export function itemInformation(theta, params) {
  const p = probabilityCorrect(theta, params);
  const { a, c } = params;
  return a * a * ((1 - p) / p) * ((p - c) / (1 - c)) ** 2;
}

/** Samples both curves on a θ grid for charting. */
export function itemCurves(params, from = -3, to = 3, step = 0.25) {
  const points = [];
  for (let theta = from; theta <= to + 1e-9; theta += step) {
    const t = Math.round(theta * 100) / 100;
    points.push({ theta: t, probability: probabilityCorrect(t, params), information: itemInformation(t, params) });
  }
  return points;
}

export function difficultyBand(b) {
  if (b < -0.5) return 'easy';
  if (b > 0.5) return 'hard';
  return 'medium';
}

/** Responses needed before an item's estimates are trusted enough to activate it (mirrors the server rule). */
export const MIN_CALIBRATION_RESPONSES = 200;
