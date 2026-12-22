import { invert, identityMinus, multiply, type Matrix, type Vector } from '../lib/leontief';

/**
 * "What things are made of": a teaching input–output model. Each thing gets a
 * tiny economy of four sectors named after its own chain (cotton farms for a
 * shirt, mines for a phone, wheat farms for bread). Every number is a teaching
 * value, chosen to be plausible in shape, not measured. Pure functions.
 */

export const THINGS = ['shirt', 'phone', 'bread'] as const;
export type ThingId = (typeof THINGS)[number];

export const SECTORS = ['materials', 'energy', 'making', 'transport'] as const;
export type SectorId = (typeof SECTORS)[number];

export interface ThingModel {
  /** A[i][j]: what sector j buys from sector i to make one unit of its output. */
  a: Matrix;
  /** Emission units per unit of output for materials, making and transport (energy depends on how clean it is). */
  emissions: Record<Exclude<SectorId, 'energy'>, number>;
  /** Final demand for one thing: one unit of "making". */
  demand: Vector;
}

export const THING_MODELS: Record<ThingId, ThingModel> = {
  shirt: {
    a: [
      // materials energy making transport  ← buyer
      [0.1, 0.02, 0.3, 0.01], // materials: cotton farms, dye
      [0.12, 0.08, 0.18, 0.25], // energy
      [0.05, 0.04, 0.12, 0.06], // making: spinning, weaving, sewing
      [0.06, 0.03, 0.12, 0.05], // transport
    ],
    emissions: { materials: 0.6, making: 0.3, transport: 0.9 },
    demand: [0, 0, 1, 0],
  },
  phone: {
    a: [
      [0.15, 0.05, 0.22, 0.01], // materials: mines, refineries
      [0.2, 0.08, 0.25, 0.25],
      [0.04, 0.05, 0.2, 0.06], // making: chips, screens, assembly
      [0.05, 0.03, 0.06, 0.05],
    ],
    emissions: { materials: 0.8, making: 0.25, transport: 0.9 },
    demand: [0, 0, 1, 0],
  },
  bread: {
    a: [
      [0.12, 0.01, 0.35, 0.01], // materials: wheat farms
      [0.08, 0.08, 0.12, 0.25],
      [0.04, 0.04, 0.06, 0.06], // making: mills, bakeries
      [0.05, 0.03, 0.08, 0.05],
    ],
    emissions: { materials: 0.9, making: 0.2, transport: 0.9 },
    demand: [0, 0, 1, 0],
  },
};

/** Energy emits this much per unit when none of it is clean… */
export const ENERGY_FOSSIL = 2;
/** …and this much even when all of it is (building and running power plants and grids). */
export const ENERGY_FLOOR = 0.1;
export const CLEAN_OPTIONS = [0, 0.5, 0.9] as const;
/** Demand for each sector can be set from 0 to this, in steps of half a unit. */
export const DEMAND_MAX = 5;
export const DEMAND_STEP = 0.5;

export function intensity(model: ThingModel, clean: number): Vector {
  const c = Math.min(1, Math.max(0, clean));
  return [model.emissions.materials, ENERGY_FLOOR + ENERGY_FOSSIL * (1 - c), model.emissions.making, model.emissions.transport];
}

export interface Solution {
  /** (I − A)⁻¹ */
  leontief: Matrix;
  /** x = (I − A)⁻¹ · y */
  output: Vector;
  /** Emissions of each sector: intensity × output. */
  emissions: Vector;
  totalOutput: number;
  totalEmissions: number;
}

export function solve(model: ThingModel, demand: Vector, clean: number): Solution {
  const leontief = invert(identityMinus(model.a));
  const output = multiply(leontief, demand);
  const e = intensity(model, clean);
  const emissions = output.map((x, i) => x * e[i]);
  return {
    leontief,
    output,
    emissions,
    totalOutput: output.reduce((s, v) => s + v, 0),
    totalEmissions: emissions.reduce((s, v) => s + v, 0),
  };
}
