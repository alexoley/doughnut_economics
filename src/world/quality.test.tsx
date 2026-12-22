import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { effectiveLevel, useWorld } from '../store/world';
import { pageHasWebGL2, pickLevel, readHints, type DeviceHints } from './quality';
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
