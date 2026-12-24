import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { effectiveLevel, useWorld } from '../store/world';
import { FrameMonitor, pageHasWebGL2, pickLevel, readHints, type DeviceHints } from './quality';
import { WorldStage } from './WorldStage';

const laptop: DeviceHints = { webgl2: true, software: false, cores: 8, memory: 8, saveData: false, coarse: false, shortSide: 900 };

describe('graphics level and the fallback without WebGL', () => {
  afterEach(() => act(() => useWorld.setState({ failed: false, ready: false, detected: false, graphicsChoice: 'auto', autoLevel: 1 })));

  it('picks level 1 (2D) when WebGL2 is missing, software-rendered or data saving is on', () => {
    // jsdom has no WebGL at all: the real probe must report that, not throw.
    expect(readHints().webgl2).toBe(false);
    expect(pickLevel({ ...laptop, webgl2: false })).toBe(1);
    expect(pickLevel({ ...laptop, software: true })).toBe(1);
    expect(pickLevel({ ...laptop, saveData: true })).toBe(1);
    expect(pickLevel(laptop)).toBe(3);
    expect(pickLevel({ ...laptop, coarse: true, shortSide: 390, memory: 4, cores: 6 })).toBe(2);
  });

  it('a failure beats every choice, and before detection the page shows 2D', () => {
    const s = { graphicsChoice: 'max', autoLevel: 3, detected: true, failed: false } as const;
    expect(effectiveLevel(s)).toBe(3);
    expect(effectiveLevel({ ...s, failed: true })).toBe(1);
    expect(effectiveLevel({ ...s, detected: false })).toBe(1);
  });

  it('checks WebGL on the page itself before 3D loads (a worker may say yes where the page cannot)', () => {
    const lose = vi.fn();
    const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext');
    spy.mockReturnValue(null);
    expect(pageHasWebGL2()).toBe(false);
    spy.mockReturnValue({ getExtension: () => ({ loseContext: lose }) } as unknown as RenderingContext);
    expect(pageHasWebGL2()).toBe(true);
    expect(lose).toHaveBeenCalled();
    spy.mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(pageHasWebGL2()).toBe(false);
    spy.mockRestore();
  });

  it('a lost WebGL context brings the 2D world back on every stage', () => {
    act(() => {
      useWorld.getState().setDetected(3, true);
      useWorld.getState().setGraphicsChoice('max');
    });
    const { container } = render(<WorldStage view="orbit" />);
    const flat = container.querySelector('.world-2d')!;
    expect(flat.querySelector('svg')).not.toBeNull();
    act(() => useWorld.getState().fail());
    expect(effectiveLevel(useWorld.getState())).toBe(1);
    expect(flat).toHaveClass('opacity-100');
    expect(flat).not.toHaveClass('opacity-0');
  });
});

describe('FrameMonitor', () => {
  /** Plays frames that are each `gap` ms apart (or follow a repeating pattern) and counts the calls. */
  function run(steps: { gap: number | number[]; seconds: number }[], costly = true) {
    const onSlow = vi.fn();
    const isCostly = vi.fn(() => costly);
    const monitor = new FrameMonitor(onSlow, isCostly);
    let now = 1000;
    monitor.frame(now);
    for (const { gap, seconds } of steps) {
      const pattern = Array.isArray(gap) ? gap : [gap];
      const end = now + seconds * 1000;
      for (let i = 0; now < end; i++) {
        now += pattern[i % pattern.length];
        monitor.frame(now);
      }
    }
    return { slow: onSlow.mock.calls.length, asked: isCostly.mock.calls.length };
  }

  it('leaves smooth motion alone and steps down when frames stay slow', () => {
    expect(run([{ gap: 16.7, seconds: 60 }]).slow).toBe(0);
    expect(run([{ gap: 33.3, seconds: 60 }]).slow).toBe(0);
    expect(run([{ gap: 60, seconds: 5 }])).toEqual({ slow: 1, asked: 0 });
  });

  it.each([260, 600, 1500])('steps down on the slowest devices too: one frame every %i ms', (gap) => {
    expect(run([{ gap, seconds: 6 }]).slow).toBe(1);
    // From level 3 to 2D takes two steps.
    expect(run([{ gap, seconds: 20 }]).slow).toBeGreaterThanOrEqual(2);
  });

  it('steps down when very slow and merely slow frames alternate', () => {
    expect(run([{ gap: [300, 100], seconds: 15 }]).slow).toBeGreaterThanOrEqual(1);
    expect(run([{ gap: [300, 300, 100], seconds: 15 }]).slow).toBeGreaterThanOrEqual(1);
  });

  it('ignores a single long gap: a tab switch, even in the middle of a slow spell', () => {
    expect(run([{ gap: 16.7, seconds: 5 }, { gap: 300_000, seconds: 1 }, { gap: 16.7, seconds: 10 }]).slow).toBe(0);
    expect(run([{ gap: 60, seconds: 2 }, { gap: 300_000, seconds: 1 }, { gap: 16.7, seconds: 10 }]).slow).toBe(0);
  });

  it('keeps 3D when the browser only holds back a window out of sight, also right after it returns', () => {
    const { slow, asked } = run([{ gap: 16.7, seconds: 5 }, { gap: 1000, seconds: 120 }, { gap: 16.7, seconds: 10 }], false);
    expect(asked).toBeGreaterThan(0);
    expect(slow).toBe(0);
    // Back in view before the first check: the average still holds the gaps, so the frame cost decides.
    expect(run([{ gap: 1000, seconds: 3 }, { gap: 16.7, seconds: 10 }], false).slow).toBe(0);
  });
});
