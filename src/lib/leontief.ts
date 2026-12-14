/**
 * A tiny, dependency-free Leontief input–output solver for the teaching model.
 *   x = (I − A)⁻¹ · y
 * where A[i][j] is the input from sector i needed per unit of output of sector j.
 */
export type Matrix = number[][];
export type Vector = number[];

/** Gauss–Jordan inverse with partial pivoting. Throws if the matrix is singular. */
export function invert(m: Matrix): Matrix {
  const n = m.length;
  const a = m.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
    }
    if (Math.abs(a[pivot][col]) < 1e-12) throw new Error('Matrix is singular');
    [a[col], a[pivot]] = [a[pivot], a[col]];
    const p = a[col][col];
    for (let c = 0; c < 2 * n; c++) a[col][c] /= p;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = a[r][col];
      for (let c = 0; c < 2 * n; c++) a[r][c] -= f * a[col][c];
    }
  }
  return a.map((row) => row.slice(n));
}

export function multiply(m: Matrix, v: Vector): Vector {
  return m.map((row) => row.reduce((sum, value, j) => sum + value * v[j], 0));
}

export function identityMinus(a: Matrix): Matrix {
  return a.map((row, i) => row.map((value, j) => (i === j ? 1 : 0) - value));
}

/** Total output each sector must produce to satisfy final demand y. */
export function totalOutput(a: Matrix, y: Vector): Vector {
  return multiply(invert(identityMinus(a)), y);
}

/** Emissions = Σ intensity_i × output_i. */
export function totalEmissions(intensity: Vector, output: Vector): number {
  return intensity.reduce((sum, e, i) => sum + e * output[i], 0);
}

/** Teaching economy: farms, energy, factories. Illustrative numbers only. */
export const TEACHING_A: Matrix = [
  // farms  energy  factories   ← buyer (column)
  [0.1, 0.02, 0.15], // farms supply
  [0.15, 0.1, 0.25], // energy supply
  [0.1, 0.1, 0.15], // factories supply
];

/** Emission intensity per unit of output. Energy depends on the clean share. */
export function teachingIntensity(cleanShare: number): Vector {
  const fossil = 1 - Math.min(Math.max(cleanShare, 0), 1);
  return [0.4, 0.1 + 2.4 * fossil, 0.6];
}
