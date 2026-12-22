/**
 * The shape of the world, shared by the 3D scene and the 2D drawing so both
 * show the same place: a torus planet lying flat, its ring around the Y axis.
 *
 * A point on the surface is (theta, phi):
 *   theta — angle around the ring, measured like atan2(z, x);
 *   phi   — angle around the tube: 0 = outer equator, π/2 = top, ±π = inner equator (facing the hole).
 * Sectors run clockwise (seen from above) from 12 o'clock, like Raworth's diagram.
 */
export const RING = 2.2;
export const TUBE = 0.95;
export const SHELL = 1.38;
export const TAU = Math.PI * 2;
/** 12 o'clock seen from above (screen up = −Z). */
export const THETA0 = -Math.PI / 2;

/** Land with houses and trees: from just above the outer wall to the edge of the foundation band. */
export const LAND_PHI: [number, number] = [0.32, 2.2];
/** The social foundation: the inner wall that faces the hole. */
export const FOUNDATION_PHI = 2.2;

export function sectorOf(theta: number, n: number): number {
  const a = (((theta - THETA0) / TAU) % 1 + 1) % 1;
  return Math.min(n - 1, Math.floor(a * n));
}

export function sectorCenter(k: number, n: number): number {
  return THETA0 + ((k + 0.5) / n) * TAU;
}

export function torusPoint(theta: number, phi: number, tube = TUBE, lift = 0): [number, number, number] {
  const r = tube + lift;
  const rho = RING + r * Math.cos(phi);
  return [rho * Math.cos(theta), r * Math.sin(phi), rho * Math.sin(theta)];
}

export function torusNormal(theta: number, phi: number): [number, number, number] {
  return [Math.cos(phi) * Math.cos(theta), Math.sin(phi), Math.cos(phi) * Math.sin(theta)];
}

/** Small, fast, seeded: the same world on the server, in 2D and in 3D. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Lake {
  theta: number;
  phi: number;
  /** World units. */
  radius: number;
}

export const LAKES: Lake[] = [
  { theta: 0.35, phi: 1.05, radius: 0.2 },
  { theta: 1.6, phi: 1.55, radius: 0.15 },
  { theta: 2.75, phi: 0.85, radius: 0.24 },
  { theta: -2.35, phi: 1.35, radius: 0.17 },
  { theta: -1.2, phi: 0.75, radius: 0.19 },
  { theta: -0.15, phi: 1.75, radius: 0.12 },
];

function wrap(a: number): number {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/** Distance along the surface (approximate, world units) from a point to a lake's edge; negative inside. */
export function lakeDistance(theta: number, phi: number): number {
  let best = Infinity;
  for (const l of LAKES) {
    const rho = RING + TUBE * Math.cos((phi + l.phi) / 2);
    const dx = wrap(theta - l.theta) * rho;
    const dy = (phi - l.phi) * TUBE;
    best = Math.min(best, Math.hypot(dx, dy) - l.radius);
  }
  return best;
}

export type PropKind = 'house' | 'tree' | 'mill';

export interface Prop {
  kind: PropKind;
  theta: number;
  phi: number;
  scale: number;
  yaw: number;
  /** 0 = innermost (closest to the hole), 1 = outermost; jittered. Decides which windows go dark first. */
  rank: number;
  /** Need sector (0–11) under this prop. */
  sector: number;
  /** 0–1 per-prop random, for colour variation. */
  tint: number;
}

export interface PropCounts {
  houses: number;
  trees: number;
  mills: number;
}

/**
 * Towns sit at fixed places so every need sector has some; houses cluster around
 * them, trees grow in woods between, windmills stand on open ground.
 */
export function makeProps(counts: PropCounts, seed = 7): Prop[] {
  const rand = rng(seed);
  const gauss = () => (rand() + rand() + rand() - 1.5) / 1.5;
  const props: Prop[] = [];
  const towns: Array<{ theta: number; phi: number; spread: number }> = [];
  for (let k = 0; k < 12; k++) {
    const base = sectorCenter(k, 12);
    towns.push({ theta: base + (rand() - 0.5) * 0.25, phi: 1.55 + (rand() - 0.5) * 0.7, spread: 0.16 + rand() * 0.08 });
    towns.push({ theta: base + (rand() - 0.5) * 0.4, phi: 0.75 + rand() * 0.35, spread: 0.1 + rand() * 0.06 });
  }
  const woods = Array.from({ length: 18 }, () => ({
    theta: rand() * TAU - Math.PI,
    phi: LAND_PHI[0] + rand() * (LAND_PHI[1] - LAND_PHI[0]),
    spread: 0.18 + rand() * 0.14,
  }));

  const okSpot = (theta: number, phi: number) => phi > LAND_PHI[0] && phi < LAND_PHI[1] + 0.05 && lakeDistance(theta, phi) > 0.05;

  const push = (kind: PropKind, theta: number, phi: number, scale: number) => {
    const inner = (phi - LAND_PHI[0]) / (LAND_PHI[1] - LAND_PHI[0]);
    props.push({
      kind,
      theta,
      phi,
      scale,
      yaw: rand() * TAU,
      rank: Math.min(1, Math.max(0, 1 - inner + (rand() - 0.5) * 0.22)),
      sector: sectorOf(theta, 12),
      tint: rand(),
    });
  };

  let guard = 0;
  while (props.filter((p) => p.kind === 'house').length < counts.houses && guard++ < counts.houses * 20) {
    // Four in five houses belong to a town; the rest are farms.
    let theta: number;
    let phi: number;
    if (rand() < 0.8) {
      const t = towns[Math.floor(rand() * towns.length)];
      theta = t.theta + gauss() * t.spread * 1.4;
      phi = t.phi + gauss() * t.spread * 2.2;
    } else {
      theta = rand() * TAU - Math.PI;
      phi = LAND_PHI[0] + rand() * (LAND_PHI[1] - LAND_PHI[0]);
    }
    if (okSpot(theta, phi)) push('house', theta, phi, 0.8 + rand() * 0.45);
  }
  guard = 0;
  while (props.filter((p) => p.kind === 'tree').length < counts.trees && guard++ < counts.trees * 20) {
    let theta: number;
    let phi: number;
    if (rand() < 0.75) {
      const w = woods[Math.floor(rand() * woods.length)];
      theta = w.theta + gauss() * w.spread * 1.5;
      phi = w.phi + gauss() * w.spread * 2;
    } else {
      theta = rand() * TAU - Math.PI;
      phi = LAND_PHI[0] - 0.1 + rand() * (LAND_PHI[1] - LAND_PHI[0] + 0.2);
    }
    if (okSpot(theta, phi)) push('tree', theta, phi, 0.7 + rand() * 0.7);
  }
  for (let i = 0; i < counts.mills; i++) {
    const theta = sectorCenter(i % 12, 12) + (rand() - 0.5) * 0.4 + (i >= 12 ? 0.2 : 0);
    const phi = 0.55 + rand() * 0.5;
    if (okSpot(theta, phi)) push('mill', theta, phi, 0.9 + rand() * 0.3);
  }
  return props;
}

/**
 * Which houses have dark windows: in each need sector, exactly the share of houses
 * equal to that sector's shortfall, innermost first. The picture and the number agree.
 */
export function darkFlags(props: Prop[], shortfall: readonly number[]): Uint8Array {
  const flags = new Uint8Array(props.length);
  const bySector: number[][] = Array.from({ length: 12 }, () => []);
  props.forEach((p, i) => {
    if (p.kind === 'house') bySector[p.sector].push(i);
  });
  bySector.forEach((idx, k) => {
    idx.sort((a, b) => props[a].rank - props[b].rank);
    const n = Math.round(Math.max(0, Math.min(1, shortfall[k] ?? 0)) * idx.length);
    for (let j = 0; j < n; j++) flags[idx[j]] = 1;
  });
  return flags;
}
