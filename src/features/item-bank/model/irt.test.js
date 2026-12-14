import { difficultyBand, itemCurves, itemInformation, probabilityCorrect } from './irt';

describe('3PL item response model', () => {
  const item = { a: 1.5, b: 0.4, c: 0.2 };

  it('gives P = c + (1 − c)/2 when ability equals difficulty', () => {
    // θ = b → e^0 = 1 → P = 0.2 + 0.8 / 2 = 0.6
    expect(probabilityCorrect(0.4, item)).toBeCloseTo(0.6, 10);
  });

  it('approaches c for very low ability and 1 for very high ability', () => {
    expect(probabilityCorrect(-10, item)).toBeCloseTo(0.2, 4);
    expect(probabilityCorrect(10, item)).toBeCloseTo(1, 4);
  });

  it('matches the closed form of item information at θ = b', () => {
    // P = 0.6 → I = a² · (0.4 / 0.6) · ((0.6 − 0.2) / 0.8)² = 2.25 · 0.6667 · 0.25 = 0.375
    expect(itemInformation(0.4, item)).toBeCloseTo(0.375, 10);
  });

  it('peaks slightly above b when guessing is possible (c > 0)', () => {
    const curves = itemCurves(item, -3, 3, 0.05);
    const peak = curves.reduce((best, p) => (p.information > best.information ? p : best));
    expect(peak.theta).toBeGreaterThan(item.b);
    expect(peak.theta).toBeLessThan(item.b + 0.5);
  });

  it('puts the peak exactly at b for the 2PL case (c = 0)', () => {
    const curves = itemCurves({ a: 1.2, b: -0.5, c: 0 }, -3, 3, 0.05);
    const peak = curves.reduce((best, p) => (p.information > best.information ? p : best));
    expect(peak.theta).toBeCloseTo(-0.5, 5);
  });

  it('classifies difficulty bands by b', () => {
    expect(difficultyBand(-1.2)).toBe('easy');
    expect(difficultyBand(0.5)).toBe('medium');
    expect(difficultyBand(0.51)).toBe('hard');
  });
});
