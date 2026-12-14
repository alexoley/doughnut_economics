import { describe, expect, it } from 'vitest';
import { invert, multiply, TEACHING_A, teachingIntensity, totalEmissions, totalOutput } from './leontief';

describe('Leontief solver', () => {
  it('inverts a matrix', () => {
    const m = [
      [4, 7],
      [2, 6],
    ];
    const inv = invert(m);
    // M · M⁻¹ must be the identity matrix.
    const product = m.map((row) => inv[0].map((_, j) => row.reduce((s, v, k) => s + v * inv[k][j], 0)));
    expect(product[0][0]).toBeCloseTo(1);
    expect(product[0][1]).toBeCloseTo(0);
    expect(product[1][0]).toBeCloseTo(0);
    expect(product[1][1]).toBeCloseTo(1);
    expect(multiply(inv, [4, 2])).toEqual([expect.closeTo(1), expect.closeTo(0)]);
  });

  it('solves x = (I − A)⁻¹ y for a textbook 2-sector economy', () => {
    const x = totalOutput(
      [
        [0.2, 0.3],
        [0.4, 0.1],
      ],
      [10, 20],
    );
    expect(x[0]).toBeCloseTo(25);
    expect(x[1]).toBeCloseTo(33.333, 2);
  });

  it('total output always exceeds final demand in the teaching model', () => {
    const y = [40, 30, 50];
    const x = totalOutput(TEACHING_A, y);
    x.forEach((v, i) => expect(v).toBeGreaterThan(y[i]));
  });

  it('more clean energy means fewer emissions for the same demand', () => {
    const x = totalOutput(TEACHING_A, [40, 30, 50]);
    expect(totalEmissions(teachingIntensity(0.8), x)).toBeLessThan(totalEmissions(teachingIntensity(0.1), x));
  });

  it('throws on a singular matrix', () => {
    expect(() =>
      invert([
        [1, 2],
        [2, 4],
      ]),
    ).toThrow();
  });
});
