import type { ViewId } from '../store/world';
import { RING, TUBE, torusPoint } from './layout';

/**
 * Camera poses in spherical form around a target. Interpolating angles (not
 * positions) makes every flight an arc around the world instead of a cut through it.
 */
export interface Pose {
  target: [number, number, number];
  dist: number;
  /** Around Y, from +Z towards +X. */
  az: number;
  /** Above the horizon. */
  el: number;
  fov: number;
  /** Radius that must fit across the frame; narrow screens move the camera back. */
  fit?: number;
}

const deg = Math.PI / 180;
const town = torusPoint(0.95, 1.35);
const townAz = Math.atan2(town[0], town[2]);
const works = torusPoint(-2.2, 1.1);
const worksAz = Math.atan2(works[0], works[2]);
const WORLD = RING + TUBE + 0.6;

export const POSES: Record<ViewId, Pose> = {
  orbit: { target: [0, -0.15, 0], dist: 10.8, az: 16 * deg, el: 31 * deg, fov: 34, fit: WORLD },
  hole: { target: [0, -0.35, 0], dist: 6.2, az: 24 * deg, el: 66 * deg, fov: 38, fit: 1.9 },
  shell: { target: [0, 0.35, 0], dist: 8.6, az: -36 * deg, el: 11 * deg, fov: 34, fit: WORLD },
  dough: { target: town, dist: 2.7, az: townAz, el: 27 * deg, fov: 36 },
  what: { target: [0, 0, 0], dist: 12, az: 0, el: 86 * deg, fov: 34, fit: WORLD },
  why: { target: [0, -0.2, 0], dist: 8.4, az: -14 * deg, el: 52 * deg, fov: 36, fit: WORLD },
  forYou: { target: town, dist: 3.4, az: townAz + 0.35, el: 33 * deg, fov: 36 },
  // The stage beside the levers is wide and short: fit the doughnut, not the whole shell.
  sandbox: { target: [0, -0.25, 0], dist: 9.6, az: 30 * deg, el: 42 * deg, fov: 34, fit: RING + TUBE - 0.15 },
  count: { target: works, dist: 3.1, az: worksAz, el: 30 * deg, fov: 36 },
  proof: { target: [0, -0.1, 0], dist: 11, az: -60 * deg, el: 24 * deg, fov: 34, fit: WORLD },
  skeptic: { target: [0, 0, 0], dist: 11.5, az: 90 * deg, el: 14 * deg, fov: 32, fit: WORLD },
  act: { target: [0, 0.2, 0], dist: 9.6, az: 150 * deg, el: 9 * deg, fov: 36, fit: WORLD },
  about: { target: [0, -0.1, 0], dist: 13.5, az: -20 * deg, el: 36 * deg, fov: 32, fit: WORLD },
};

/** The home page's scroll story: one pose per chapter. */
export const STORY: ViewId[] = ['orbit', 'hole', 'shell', 'dough', 'what'];

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function lerpAngle(a: number, b: number, t: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

export function mixPose(a: Pose, b: Pose, t: number): Pose {
  return {
    target: [lerp(a.target[0], b.target[0], t), lerp(a.target[1], b.target[1], t), lerp(a.target[2], b.target[2], t)],
    // Distances blend in log space so zooming feels even.
    dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), t)),
    az: lerpAngle(a.az, b.az, t),
    el: lerp(a.el, b.el, t),
    fov: lerp(a.fov, b.fov, t),
    fit: a.fit !== undefined && b.fit !== undefined ? lerp(a.fit, b.fit, t) : t < 0.5 ? a.fit : b.fit,
  };
}

/** Pose along the scroll story; p in 0–1. Each chapter holds still for a moment before moving on. */
export function storyPose(p: number): Pose {
  const n = STORY.length - 1;
  const x = Math.min(n, Math.max(0, p * n));
  const i = Math.min(n - 1, Math.floor(x));
  const local = x - i;
  // Hold the first and last 15% of each segment.
  const t = smooth(Math.min(1, Math.max(0, (local - 0.15) / 0.7)));
  return mixPose(POSES[STORY[i]], POSES[STORY[i + 1]], t);
}

/** How much smaller the world is drawn when a stage moves it sideways (to leave room for text). */
export const zoomOutForShift = (shiftX: number) => 1 + Math.abs(shiftX) * 0.9;

/** Camera position for a pose at a given aspect ratio (width / height); `zoomOut` > 1 steps back further. */
export function poseToPosition(p: Pose, aspect: number, zoomOut = 1): [number, number, number] {
  let dist = p.dist;
  if (p.fit) {
    const hfov = 2 * Math.atan(Math.tan((p.fov * deg) / 2) * aspect);
    const vfov = p.fov * deg;
    const need = p.fit / Math.sin(Math.min(hfov, vfov) / 2);
    dist = Math.max(dist, need * 0.98 * zoomOut);
  }
  const ce = Math.cos(p.el);
  return [p.target[0] + dist * ce * Math.sin(p.az), p.target[1] + dist * Math.sin(p.el), p.target[2] + dist * ce * Math.cos(p.az)];
}

export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
