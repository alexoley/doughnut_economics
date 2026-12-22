import { describe, expect, it } from 'vitest';
import { CLEAN_OPTIONS, SECTORS, THINGS, THING_MODELS, solve } from '../sim/things';
import { identityMinus, invert, multiply, totalEmissions, totalOutput } from './leontief';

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

  it('refuses a singular matrix', () => {
    expect(() =>
      invert([
        [1, 2],
        [2, 4],
      ]),
    ).toThrow();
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
    expect(totalEmissions([1, 2], x)).toBeCloseTo(25 + 66.667, 2);
  });
});

describe('What things are made of (teaching model)', () => {
  it.each(THINGS)('%s: every sector can produce more than it uses up', (thing) => {
    const a = THING_MODELS[thing].a;
    // Column sums below 1: each sector needs less than one unit of inputs per unit of output.
    for (let j = 0; j < SECTORS.length; j++) expect(a.reduce((s, row) => s + row[j], 0)).toBeLessThan(1);
    const { leontief } = solve(THING_MODELS[thing], THING_MODELS[thing].demand, 0);
    // (I − A) · (I − A)⁻¹ = I, and every entry of the inverse is non-negative.
    const m = identityMinus(a);
    m.forEach((row, i) =>
      leontief[0].forEach((_, j) => expect(row.reduce((s, v, k) => s + v * leontief[k][j], 0)).toBeCloseTo(i === j ? 1 : 0)),
    );
    leontief.flat().forEach((v) => expect(v).toBeGreaterThanOrEqual(0));
  });

  it.each(THINGS)('%s: one thing pulls more than one unit of work through the economy', (thing) => {
    const s = solve(THING_MODELS[thing], THING_MODELS[thing].demand, 0);
    expect(s.output[2]).toBeGreaterThan(1);
    expect(s.totalOutput).toBeGreaterThan(1.5);
    s.output.forEach((v) => expect(v).toBeGreaterThan(0));
  });

  it('is linear: twice the demand needs twice the output', () => {
    const m = THING_MODELS.phone;
    const one = solve(m, [0, 0, 1, 0], 0.5);
    const two = solve(m, [0, 0, 2, 0], 0.5);
    two.output.forEach((v, i) => expect(v).toBeCloseTo(one.output[i] * 2));
    expect(two.totalEmissions).toBeCloseTo(one.totalEmissions * 2);
  });

  it('cleaner energy cuts emissions without changing the work needed', () => {
    const m = THING_MODELS.shirt;
    const [dirty, half, clean] = CLEAN_OPTIONS.map((c) => solve(m, m.demand, c));
    expect(half.totalEmissions).toBeLessThan(dirty.totalEmissions);
    expect(clean.totalEmissions).toBeLessThan(half.totalEmissions);
    expect(clean.totalOutput).toBeCloseTo(dirty.totalOutput);
  });
});
