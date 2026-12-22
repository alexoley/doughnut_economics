/**
 * The trim tab game: a heavy ship you steer only through a small tab on its
 * rudder. The tab turns the opposite way, the water swings the big rudder, the
 * rudder slowly turns the ship. Pure functions; time is in seconds, angles in
 * degrees, distances in the sea's own units (the sea is SEA_W × SEA_H and wraps).
 * There is no timer and no way to lose.
 */

export const SEA_W = 600;
export const SEA_H = 360;
export const SHIP_LENGTH = 52;
/** Units per second. */
export const SPEED = 30;
/** The tab's largest angle. */
export const TAB_MAX = 30;
/** How far the rudder swings for each degree of tab (the other way). */
export const RUDDER_PER_TAB = 0.9;
/** Seconds for the tab, the rudder and the ship's turn to settle: the ship is the slowest. */
export const TAB_TIME = 0.12;
export const RUDDER_TIME = 0.9;
export const TURN_TIME = 1.8;
/** Degrees per second of turn for each degree of rudder, once settled. */
export const TURN_PER_RUDDER = 0.45;
export const STEP = 1 / 60;

/** The doughnut-shaped harbour. */
export const HARBOUR = { x: 478, y: 112, inner: 24, outer: 44 } as const;
/** Inside this distance from the harbour's centre the ship has arrived. */
export const ARRIVE = 30;

export interface TrimState {
  x: number;
  y: number;
  /** 0 = up the screen, clockwise positive. */
  heading: number;
  /** Degrees per second, clockwise positive. */
  turn: number;
  /** Positive = trailing edge to port (left); this pushes the rudder to starboard. */
  tab: number;
  /** Positive = trailing edge to starboard (right): the ship turns right. */
  rudder: number;
  arrived: boolean;
  /** Seconds since the start, for the wake. */
  t: number;
}

export const START: TrimState = { x: 120, y: 292, heading: 18, turn: 0, tab: 0, rudder: 0, arrived: false, t: 0 };

const wrap = (v: number, size: number) => ((v % size) + size) % size;
const towards = (v: number, target: number, time: number, dt: number) => v + (target - v) * (1 - Math.exp(-dt / time));

/** Shortest signed angle from a to b, in (−180, 180]. */
export function angleDiff(a: number, b: number): number {
  const d = wrap(b - a + 180, 360) - 180;
  return d === -180 ? 180 : d;
}

/** Distance and bearing to the harbour as seen on the screen (not through the wrapping edges). */
export function toHarbour(s: Pick<TrimState, 'x' | 'y' | 'heading'>): { distance: number; bearing: number } {
  const dx = HARBOUR.x - s.x;
  const dy = HARBOUR.y - s.y;
  const distance = Math.hypot(dx, dy);
  const absolute = (Math.atan2(dx, -dy) * 180) / Math.PI;
  return { distance, bearing: angleDiff(s.heading, absolute) };
}

/**
 * Advance by `dt` seconds with the control held at `input` (−1 turn left … +1 turn right).
 * Runs in fixed small steps, so the same inputs always give the same course.
 */
export function advance(state: TrimState, input: number, dt: number): TrimState {
  const u = Math.max(-1, Math.min(1, input));
  let s = { ...state };
  let left = dt;
  while (left > 1e-9) {
    const h = Math.min(STEP, left);
    left -= h;
    if (s.arrived) {
      // Settle inside the harbour: tab and rudder straighten, the ship stops turning.
      s.tab = towards(s.tab, 0, TAB_TIME, h);
      s.rudder = towards(s.rudder, 0, RUDDER_TIME, h);
      s.turn = towards(s.turn, 0, TURN_TIME, h);
      s.t += h;
      continue;
    }
    const tab = towards(s.tab, u * TAB_MAX, TAB_TIME, h);
    const rudder = towards(s.rudder, RUDDER_PER_TAB * tab, RUDDER_TIME, h);
    const turn = towards(s.turn, TURN_PER_RUDDER * rudder, TURN_TIME, h);
    const heading = wrap(s.heading + turn * h, 360);
    const rad = (heading * Math.PI) / 180;
    const x = wrap(s.x + Math.sin(rad) * SPEED * h, SEA_W);
    const y = wrap(s.y - Math.cos(rad) * SPEED * h, SEA_H);
    s = { ...s, tab, rudder, turn, heading, x, y, t: s.t + h };
    if (toHarbour(s).distance < ARRIVE) s.arrived = true;
  }
  return s;
}

