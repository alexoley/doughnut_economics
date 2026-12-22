import type { CeilingId, NeedId } from '../content/types';
import { rng } from './layout';

/**
 * Flat silhouettes the particles gather into: one per dimension, plus the
 * doughnut itself. Each is a union of simple primitives minus a few holes,
 * in a −1…1 box with y pointing up. Pure data, so it can be tested.
 */
type Prim =
  | { t: 'circle'; x: number; y: number; r: number }
  | { t: 'ellipse'; x: number; y: number; rx: number; ry: number; rot?: number }
  | { t: 'rect'; x: number; y: number; w: number; h: number; r?: number }
  | { t: 'ring'; x: number; y: number; r0: number; r1: number }
  | { t: 'poly'; pts: number[] }
  | { t: 'heart' };

export interface ShapeDef {
  add: Prim[];
  sub?: Prim[];
}

export type ShapeId =
  | 'wheat'
  | 'heart'
  | 'book'
  | 'briefcase'
  | 'drop'
  | 'bolt'
  | 'bus'
  | 'house'
  | 'equals'
  | 'people'
  | 'bubble'
  | 'scales'
  | 'thermometer'
  | 'wave'
  | 'flask'
  | 'sprout'
  | 'tree'
  | 'bird'
  | 'cloud'
  | 'umbrella'
  | 'doughnut'
  | 'leaf'
  | 'shirt'
  | 'phone'
  | 'bread'
  | 'rock'
  | 'ship'
  | 'truck'
  | 'factory';

function inPoly(pts: number[], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
    const xi = pts[i];
    const yi = pts[i + 1];
    const xj = pts[j];
    const yj = pts[j + 1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function inPrim(p: Prim, x: number, y: number): boolean {
  switch (p.t) {
    case 'circle':
      return (x - p.x) ** 2 + (y - p.y) ** 2 <= p.r * p.r;
    case 'ellipse': {
      const c = Math.cos(-(p.rot ?? 0));
      const s = Math.sin(-(p.rot ?? 0));
      const dx = x - p.x;
      const dy = y - p.y;
      const u = dx * c - dy * s;
      const v = dx * s + dy * c;
      return (u / p.rx) ** 2 + (v / p.ry) ** 2 <= 1;
    }
    case 'rect': {
      const r = p.r ?? 0;
      const dx = Math.max(Math.abs(x - p.x) - (p.w / 2 - r), 0);
      const dy = Math.max(Math.abs(y - p.y) - (p.h / 2 - r), 0);
      return dx * dx + dy * dy <= r * r + 1e-9;
    }
    case 'ring': {
      const d = Math.hypot(x - p.x, y - p.y);
      return d >= p.r0 && d <= p.r1;
    }
    case 'poly':
      return inPoly(p.pts, x, y);
    case 'heart': {
      const X = x * 1.2;
      const Y = y * 1.2 + 0.15;
      return (X * X + Y * Y - 1) ** 3 - X * X * Y * Y * Y <= 0;
    }
  }
}

export function insideShape(def: ShapeDef, x: number, y: number): boolean {
  return def.add.some((p) => inPrim(p, x, y)) && !(def.sub ?? []).some((p) => inPrim(p, x, y));
}

function wavePoly(y0: number): number[] {
  const top: number[] = [];
  const bottom: number[] = [];
  for (let i = 0; i <= 24; i++) {
    const x = -0.95 + (1.9 * i) / 24;
    const y = y0 + 0.18 * Math.sin(x * Math.PI * 1.4);
    top.push(x, y + 0.13);
    bottom.unshift(x, y - 0.13);
  }
  return [...top, ...bottom];
}

function leafPoly(cx: number, cy: number, len: number, rot: number): number[] {
  const pts: number[] = [];
  const n = 18;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = (t - 0.5) * len;
    const v = 0.42 * len * 0.5 * Math.sin(Math.PI * t);
    pts.push(cx + u * c - v * s, cy + u * s + v * c);
  }
  for (let i = n - 1; i > 0; i--) {
    const t = i / n;
    const u = (t - 0.5) * len;
    const v = -0.42 * len * 0.5 * Math.sin(Math.PI * t);
    pts.push(cx + u * c - v * s, cy + u * s + v * c);
  }
  return pts;
}

export const SHAPES: Record<ShapeId, ShapeDef> = {
  /* Things taken apart on the "how to count" page, and the links of their chains. */
  shirt: {
    add: [{ t: 'poly', pts: [-0.28, 0.82, -0.78, 0.62, -1, 0.18, -0.74, -0.04, -0.55, 0.22, -0.55, -0.88, 0.55, -0.88, 0.55, 0.22, 0.74, -0.04, 1, 0.18, 0.78, 0.62, 0.28, 0.82] }],
    sub: [{ t: 'ellipse', x: 0, y: 0.84, rx: 0.27, ry: 0.17 }],
  },
  phone: {
    add: [{ t: 'rect', x: 0, y: 0, w: 0.95, h: 1.85, r: 0.16 }],
    sub: [
      { t: 'rect', x: 0, y: 0.04, w: 0.74, h: 1.4, r: 0.04 },
      { t: 'circle', x: 0, y: -0.8, r: 0.06 },
    ],
  },
  bread: {
    add: [
      { t: 'ellipse', x: 0, y: 0.05, rx: 0.98, ry: 0.58 },
      { t: 'rect', x: 0, y: -0.3, w: 1.9, h: 0.7, r: 0.12 },
    ],
    sub: [-0.45, 0, 0.45].map((x) => ({ t: 'ellipse' as const, x, y: 0.32, rx: 0.2, ry: 0.045, rot: 0.75 })),
  },
  rock: {
    add: [{ t: 'poly', pts: [-0.82, -0.55, -0.95, 0.08, -0.45, 0.62, 0.18, 0.75, 0.8, 0.35, 0.95, -0.28, 0.45, -0.65] }],
    sub: [{ t: 'poly', pts: [-0.2, 0.1, 0.25, 0.32, 0.1, -0.18] }],
  },
  ship: {
    add: [
      { t: 'poly', pts: [-1, -0.05, 1, -0.05, 0.72, -0.5, -0.8, -0.5] },
      { t: 'rect', x: -0.38, y: 0.17, w: 0.36, h: 0.36 },
      { t: 'rect', x: 0.02, y: 0.17, w: 0.36, h: 0.36 },
      { t: 'rect', x: -0.18, y: 0.5, w: 0.36, h: 0.3 },
      { t: 'rect', x: 0.58, y: 0.3, w: 0.26, h: 0.62 },
    ],
  },
  factory: {
    add: [
      { t: 'poly', pts: [-1, -0.85, 1, -0.85, 1, 0.05, 0.55, -0.25, 0.55, 0.05, 0.1, -0.25, 0.1, 0.05, -0.35, -0.25, -0.35, 0.3, -0.6, 0.3, -0.6, 0.95, -0.85, 0.95, -0.85, 0.3, -1, 0.3] },
    ],
    sub: [-0.62, -0.12, 0.38].map((x) => ({ t: 'rect' as const, x, y: -0.5, w: 0.22, h: 0.22 })),
  },
  truck: {
    add: [
      { t: 'rect', x: -0.25, y: 0.12, w: 1.3, h: 0.9, r: 0.06 },
      { t: 'poly', pts: [0.45, -0.32, 0.98, -0.32, 0.98, 0.12, 0.75, 0.42, 0.45, 0.42] },
      { t: 'circle', x: -0.62, y: -0.5, r: 0.19 },
      { t: 'circle', x: 0.7, y: -0.5, r: 0.19 },
    ],
    sub: [{ t: 'poly', pts: [0.58, 0.12, 0.84, 0.12, 0.7, 0.32, 0.58, 0.32] }],
  },
  wheat: {
    add: [
      { t: 'rect', x: 0, y: -0.35, w: 0.08, h: 1.25 },
      ...[0.0, 0.27, 0.54].flatMap((y) => [
        { t: 'ellipse' as const, x: -0.15, y, rx: 0.11, ry: 0.22, rot: 0.55 },
        { t: 'ellipse' as const, x: 0.15, y, rx: 0.11, ry: 0.22, rot: -0.55 },
      ]),
      { t: 'ellipse', x: 0, y: 0.85, rx: 0.1, ry: 0.2 },
    ],
  },
  heart: { add: [{ t: 'heart' }] },
  book: {
    add: [
      { t: 'poly', pts: [-0.95, 0.65, -0.05, 0.5, -0.05, -0.8, -0.95, -0.62] },
      { t: 'poly', pts: [0.05, 0.5, 0.95, 0.65, 0.95, -0.62, 0.05, -0.8] },
    ],
  },
  briefcase: {
    add: [
      { t: 'rect', x: 0, y: -0.2, w: 1.8, h: 1.15, r: 0.14 },
      { t: 'ring', x: 0, y: 0.42, r0: 0.2, r1: 0.34 },
    ],
    sub: [{ t: 'rect', x: 0, y: 0.05, w: 2, h: 0.08 }],
  },
  drop: {
    add: [
      { t: 'circle', x: 0, y: -0.32, r: 0.58 },
      { t: 'poly', pts: [-0.53, -0.1, 0.53, -0.1, 0, 0.98] },
    ],
  },
  bolt: { add: [{ t: 'poly', pts: [-0.05, 1, 0.45, 1, 0.1, 0.18, 0.5, 0.18, -0.35, -1, -0.05, -0.12, -0.45, -0.12] }] },
  bus: {
    add: [
      { t: 'rect', x: 0, y: 0.05, w: 1.9, h: 1.05, r: 0.2 },
      { t: 'circle', x: -0.55, y: -0.55, r: 0.2 },
      { t: 'circle', x: 0.55, y: -0.55, r: 0.2 },
    ],
    sub: [
      { t: 'rect', x: -0.55, y: 0.25, w: 0.42, h: 0.3, r: 0.05 },
      { t: 'rect', x: 0, y: 0.25, w: 0.42, h: 0.3, r: 0.05 },
      { t: 'rect', x: 0.55, y: 0.25, w: 0.42, h: 0.3, r: 0.05 },
    ],
  },
  house: {
    add: [{ t: 'poly', pts: [-0.75, -0.9, 0.75, -0.9, 0.75, 0.15, 0, 0.9, -0.75, 0.15] }],
    sub: [
      { t: 'rect', x: 0, y: -0.6, w: 0.32, h: 0.6 },
      { t: 'rect', x: -0.4, y: -0.1, w: 0.26, h: 0.26 },
      { t: 'rect', x: 0.4, y: -0.1, w: 0.26, h: 0.26 },
    ],
  },
  equals: {
    add: [
      { t: 'rect', x: 0, y: 0.33, w: 1.7, h: 0.36, r: 0.08 },
      { t: 'rect', x: 0, y: -0.33, w: 1.7, h: 0.36, r: 0.08 },
    ],
  },
  people: {
    add: [
      { t: 'circle', x: -0.42, y: 0.42, r: 0.24 },
      { t: 'circle', x: 0.42, y: 0.42, r: 0.24 },
      { t: 'ellipse', x: -0.42, y: -0.42, rx: 0.4, ry: 0.48 },
      { t: 'ellipse', x: 0.42, y: -0.42, rx: 0.4, ry: 0.48 },
    ],
    sub: [{ t: 'rect', x: 0, y: -1.05, w: 2, h: 0.5 }],
  },
  bubble: {
    add: [
      { t: 'rect', x: 0, y: 0.15, w: 1.8, h: 1.15, r: 0.3 },
      { t: 'poly', pts: [-0.5, -0.38, -0.05, -0.38, -0.62, -0.95] },
    ],
  },
  scales: {
    add: [
      { t: 'rect', x: 0, y: 0.58, w: 1.75, h: 0.09 },
      { t: 'rect', x: 0, y: -0.15, w: 0.1, h: 1.45 },
      { t: 'rect', x: 0, y: -0.85, w: 0.8, h: 0.12, r: 0.04 },
      { t: 'ellipse', x: -0.68, y: 0.06, rx: 0.32, ry: 0.13 },
      { t: 'ellipse', x: 0.68, y: 0.06, rx: 0.32, ry: 0.13 },
      { t: 'rect', x: -0.68, y: 0.32, w: 0.04, h: 0.5 },
      { t: 'rect', x: 0.68, y: 0.32, w: 0.04, h: 0.5 },
    ],
  },
  thermometer: {
    add: [
      { t: 'circle', x: 0, y: -0.6, r: 0.33 },
      { t: 'rect', x: 0, y: 0.2, w: 0.3, h: 1.5, r: 0.15 },
    ],
  },
  wave: { add: [{ t: 'poly', pts: wavePoly(0.35) }, { t: 'poly', pts: wavePoly(-0.3) }] },
  flask: { add: [{ t: 'poly', pts: [-0.2, 1, 0.2, 1, 0.2, 0.3, 0.75, -0.85, -0.75, -0.85, -0.2, 0.3] }] },
  sprout: {
    add: [
      { t: 'rect', x: 0, y: -0.4, w: 0.09, h: 1.1 },
      { t: 'poly', pts: leafPoly(-0.38, 0.32, 0.85, 0.5) },
      { t: 'poly', pts: leafPoly(0.38, 0.32, 0.85, -0.5) },
    ],
  },
  tree: {
    add: [
      { t: 'poly', pts: [0, 1, 0.72, -0.3, -0.72, -0.3] },
      { t: 'rect', x: 0, y: -0.62, w: 0.22, h: 0.65 },
    ],
  },
  bird: {
    add: [
      { t: 'ellipse', x: 0, y: -0.05, rx: 0.62, ry: 0.32, rot: 0.15 },
      { t: 'circle', x: 0.58, y: 0.22, r: 0.22 },
      { t: 'poly', pts: [0.78, 0.24, 1, 0.16, 0.78, 0.12] },
      { t: 'poly', pts: [-0.2, 0.1, 0.25, 0.05, -0.35, 0.85] },
      { t: 'poly', pts: [-0.55, -0.05, -1, 0.15, -0.95, -0.25] },
    ],
  },
  cloud: {
    add: [
      { t: 'circle', x: -0.45, y: -0.1, r: 0.38 },
      { t: 'circle', x: 0.05, y: 0.15, r: 0.48 },
      { t: 'circle', x: 0.5, y: -0.1, r: 0.36 },
      { t: 'rect', x: 0, y: -0.3, w: 1.6, h: 0.4, r: 0.2 },
    ],
  },
  umbrella: {
    add: [
      { t: 'ellipse', x: 0, y: 0.15, rx: 0.95, ry: 0.72 },
      { t: 'rect', x: 0, y: -0.4, w: 0.08, h: 1.05 },
      { t: 'ring', x: 0.14, y: -0.9, r0: 0.07, r1: 0.15 },
    ],
    // Cut the lower half of the canopy, but not the handle.
    sub: [{ t: 'poly', pts: [-1.2, 0.14, 1.2, 0.14, 1.2, -1.2, 0.06, -1.2, 0.06, 0.14, -0.06, 0.14, -0.06, -1.2, -1.2, -1.2] }],
  },

  doughnut: { add: [{ t: 'ring', x: 0, y: 0, r0: 0.38, r1: 0.95 }] },
  leaf: { add: [{ t: 'poly', pts: leafPoly(0, 0.05, 1.8, 0.75) }, { t: 'rect', x: -0.55, y: -0.55, w: 0.07, h: 0.5 }] },
};

export const NEED_SHAPE: Record<NeedId, ShapeId> = {
  food: 'wheat',
  health: 'heart',
  education: 'book',
  incomeWork: 'briefcase',
  water: 'drop',
  energy: 'bolt',
  connectivity: 'bus',
  housing: 'house',
  equality: 'equals',
  socialCohesion: 'people',
  politicalVoice: 'bubble',
  peaceJustice: 'scales',
};

export const CEILING_SHAPE: Record<CeilingId, ShapeId> = {
  climate: 'thermometer',
  oceanAcid: 'wave',
  chemical: 'flask',
  nitrogenPhosphorus: 'sprout',
  freshwater: 'drop',
  land: 'tree',
  biodiversity: 'bird',
  airPollution: 'cloud',
  ozone: 'umbrella',
};

/** n points inside the shape: x, y in −1…1, z a thin random depth. */
export function sampleShape(id: ShapeId, n: number, seed = 1): Float32Array {
  const def = SHAPES[id];
  const rand = rng(seed);
  const out = new Float32Array(n * 3);
  let k = 0;
  let tries = 0;
  while (k < n && tries < n * 60) {
    tries++;
    const x = rand() * 2.2 - 1.1;
    const y = rand() * 2.2 - 1.1;
    if (!insideShape(def, x, y)) continue;
    out[k * 3] = x;
    out[k * 3 + 1] = y;
    out[k * 3 + 2] = (rand() - 0.5) * 0.12;
    k++;
  }
  // Degenerate shape: stack the rest on found points rather than at the origin.
  for (let i = k; i < n; i++) {
    const j = k ? i % k : 0;
    out[i * 3] = out[j * 3];
    out[i * 3 + 1] = out[j * 3 + 1];
    out[i * 3 + 2] = out[j * 3 + 2];
  }
  return out;
}
