import type { GraphicsLevel } from '../store/world';

/**
 * Picks a graphics level for this device and watches real frame times.
 * Nothing here is a promise about the device: "auto" starts from hints and
 * steps down as soon as frames take too long.
 */
export interface DeviceHints {
  webgl2: boolean;
  /** SwiftShader, llvmpipe and similar: 3D would run on the CPU. */
  software: boolean;
  cores: number;
  /** GiB, from navigator.deviceMemory (Chromium only); null when unknown. */
  memory: number | null;
  saveData: boolean;
  coarse: boolean;
  /** Shortest screen side in CSS pixels. */
  shortSide: number;
}

type NavigatorHints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

export function readHints(): DeviceHints {
  let webgl2 = false;
  let software = false;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (gl) {
      webgl2 = true;
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
      software = /swiftshader|llvmpipe|software|basic render/i.test(renderer);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    webgl2 = false;
  }
  return { webgl2, software, ...readHintsWithout3D() };
}

/**
 * Whether this page itself (not a worker) can make a WebGL 2 context. A worker may
 * answer yes where the page cannot: Chrome with 3D turned off by policy or a switch.
 * Called right before the engine loads, at an idle moment.
 */
export function pageHasWebGL2(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

type Probe = { webgl2: boolean; software: boolean; unsure?: boolean };

/**
 * The same hints, with the WebGL check done in a worker (OffscreenCanvas) so the
 * main thread stays free while the page becomes interactive. Browsers that cannot
 * make a WebGL context in a worker get the main-thread check, at an idle moment.
 */
export function readHintsAsync(): Promise<DeviceHints> {
  const onMain = () =>
    new Promise<DeviceHints>((resolve) => {
      const run = () => resolve(readHints());
      if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(run, { timeout: 1500 });
      else setTimeout(run, 300);
    });
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return onMain();
  return new Promise<DeviceHints>((resolve) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL('./probe.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      onMain().then(resolve);
      return;
    }
    let settled = false;
    const finish = (p: Probe | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker.terminate();
      if (!p || p.unsure) onMain().then(resolve);
      else resolve({ ...readHintsWithout3D(), webgl2: p.webgl2, software: p.software });
    };
    const timer = window.setTimeout(() => finish(null), 5000);
    worker.onmessage = (e: MessageEvent<Probe>) => finish(e.data);
    worker.onerror = () => finish(null);
  });
}

function readHintsWithout3D(): Omit<DeviceHints, 'webgl2' | 'software'> {
  const nav = navigator as NavigatorHints;
  return {
    cores: nav.hardwareConcurrency || 4,
    memory: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null,
    saveData: nav.connection?.saveData === true,
    coarse: window.matchMedia?.('(pointer: coarse)').matches ?? false,
    shortSide: Math.min(window.screen?.width || window.innerWidth, window.screen?.height || window.innerHeight),
  };
}

/** Pure, so it can be tested: hints in, level out. */
export function pickLevel(h: DeviceHints): GraphicsLevel {
  if (!h.webgl2 || h.software || h.saveData) return 1;
  const memory = h.memory ?? 4;
  if (memory <= 2 || h.cores <= 2) return 1;
  if (h.coarse || h.shortSide < 600) return memory >= 6 && h.cores >= 8 ? 2 : memory >= 4 ? 2 : 1;
  if (memory >= 8 && h.cores >= 8) return 3;
  return 2;
}

/** A frame slower than this (28 a second) no longer looks smooth, in ms. */
export const SLOW_FRAME = 1000 / 28;

/** Longer than this between two frames is a gap rather than a slow frame, in ms. */
const LONG_GAP = 250;

/**
 * Frame-time watchdog. Calls `onSlow` when the average frame takes longer than
 * `budgetMs` for `windowMs` in a row; then waits `graceMs` before judging again.
 *
 * One long gap on its own (tab switch, a GC pause, a page change) is ignored. Several in
 * a row are either a device that cannot keep up, or a browser holding back a window that
 * is out of sight (another workspace, a hidden panel) while still calling it visible.
 * `isCostly` tells them apart: it reports whether drawing a frame really takes that long.
 */
export class FrameMonitor {
  private avg = 16.7;
  private last = 0;
  private slowSince = 0;
  private quietUntil = 0;
  /** Long gaps in a row, up to the latest frame. */
  private gaps = 0;
  /** The current average includes such gaps, so it says nothing about the device by itself. */
  private doubtful = false;

  constructor(
    private onSlow: () => void,
    private isCostly: () => boolean = () => true,
    private budgetMs = SLOW_FRAME,
    private windowMs = 2500,
    private graceMs = 4000,
  ) {}

  frame(now: number): void {
    const gap = this.last ? now - this.last : 16.7;
    this.last = now;
    this.gaps = gap > LONG_GAP ? this.gaps + 1 : 0;
    if (this.gaps === 1) {
      // Not counted either way: a slow spell goes on after it, minus the gap itself.
      if (this.slowSince) this.slowSince += gap;
      return;
    }
    if (this.gaps > 1) this.doubtful = true;
    const dt = Math.min(gap, 1000);
    this.avg += (dt - this.avg) * 0.08;
    if (now < this.quietUntil) return;
    if (this.avg > this.budgetMs) {
      if (!this.slowSince) this.slowSince = now;
      else if (now - this.slowSince > this.windowMs) {
        this.slowSince = 0;
        this.quietUntil = now + this.graceMs;
        this.avg = 16.7;
        const deviceIsSlow = !this.doubtful || this.isCostly();
        this.doubtful = false;
        if (deviceIsSlow) this.onSlow();
      }
    } else {
      this.slowSince = 0;
      this.doubtful = false;
    }
  }

  /** Call when rendering resumes after a pause, so the gap does not count. */
  reset(now = 0): void {
    this.last = 0;
    this.gaps = 0;
    this.slowSince = 0;
    this.quietUntil = now + 1500;
  }
}

/** ?graphics=light|standard|max forces a level for this visit (used by screenshots and support). */
export function forcedChoiceFromUrl(): 'light' | 'standard' | 'max' | null {
  try {
    const v = new URLSearchParams(window.location.search).get('graphics');
    return v === 'light' || v === 'standard' || v === 'max' ? v : null;
  } catch {
    return null;
  }
}
