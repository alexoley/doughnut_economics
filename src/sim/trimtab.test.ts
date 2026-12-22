import { describe, expect, it } from 'vitest';
import { ARRIVE, HARBOUR, SEA_W, START, TAB_MAX, advance, angleDiff, toHarbour, type TrimState } from './trimtab';

/** A patient helmsman: point the tab so the ship turns towards the harbour. */
function steer(s: TrimState): number {
  return Math.max(-1, Math.min(1, toHarbour(s).bearing / 25));
}

describe('trim tab game', () => {
  it('measures angles the short way round and points to the harbour as drawn', () => {
    expect(angleDiff(350, 10)).toBe(20);
    expect(angleDiff(10, 350)).toBe(-20);
    // From the start the harbour lies ahead and to the right.
    const start = toHarbour(START);
    expect(start.bearing).toBeGreaterThan(30);
    expect(start.bearing).toBeLessThan(60);
    expect(toHarbour({ x: HARBOUR.x - 100, y: HARBOUR.y, heading: 90 })).toEqual({ distance: 100, bearing: 0 });
  });

  it('wraps around the edges of the sea, so the ship can never be lost', () => {
    const s = advance({ ...START, x: SEA_W - 1, heading: 90 }, 0, 1);
    expect(s.x).toBeGreaterThanOrEqual(0);
    expect(s.x).toBeLessThan(40);
  });

  it('goes straight without a touch', () => {
    const s = advance(START, 0, 30);
    expect(s.heading).toBeCloseTo(START.heading);
    expect(s.rudder).toBe(0);
    expect(s.arrived).toBe(false);
  });

  it('moves the tab one way and the rudder the other, and the ship follows slowly', () => {
    const quick = advance(START, 1, 0.5);
    expect(quick.tab).toBeGreaterThan(TAB_MAX * 0.9);
    expect(quick.rudder).toBeGreaterThan(0);
    // Half a second of full tab barely moves a heavy ship…
    expect(angleDiff(START.heading, quick.heading)).toBeLessThan(2);
    // …a steady push turns it a long way.
    expect(angleDiff(START.heading, advance(START, 1, 6).heading)).toBeGreaterThan(40);
    expect(angleDiff(START.heading, advance(START, -1, 6).heading)).toBeLessThan(-40);
  });

  it('keeps turning for a while after the tab is let go', () => {
    const pushed = advance(START, 1, 3);
    const after = advance(pushed, 0, 1);
    expect(angleDiff(pushed.heading, after.heading)).toBeGreaterThan(3);
  });

  it('reaches the harbour with steady small corrections, and settles there', () => {
    let s = START;
    for (let i = 0; i < 60 * 40 && !s.arrived; i++) s = advance(s, steer(s), 1 / 60);
    expect(s.arrived).toBe(true);
    expect(toHarbour(s).distance).toBeLessThan(ARRIVE);
    const settled = advance(s, 1, 10);
    expect(settled.x).toBe(s.x);
    expect(Math.abs(settled.turn)).toBeLessThan(0.5);
  });

  it('gives the same course for the same inputs', () => {
    const a = advance(advance(START, 1, 2.5), -0.4, 3);
    const b = advance(advance(START, 1, 2.5), -0.4, 3);
    expect(a).toEqual(b);
  });
});
