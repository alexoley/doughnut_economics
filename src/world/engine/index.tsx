import { advance, createRoot, useFrame } from '@react-three/fiber';
import { Component, type ReactNode } from 'react';
import type * as THREE from 'three';
import { useWorld, type GraphicsLevel } from '../../store/world';
import { FrameMonitor, SLOW_FRAME } from '../quality';
import { primaryStage, subscribeStages, type StageEntry } from '../stages';
import { Controller } from './controller';

/**
 * The 3D layer. One canvas for the whole visit: it moves (as a DOM node, with
 * its WebGL context) into whichever <WorldStage> is most visible, so a page
 * change is a camera flight inside the same world, not a new world.
 */
export interface Engine {
  setLevel(level: GraphicsLevel): void;
  dispose(): void;
}

class Boundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error('[world] 3D scene failed, showing 2D instead.', error);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** R3F drives the frame: priority 1 means we render ourselves (post-processing at level 3). */
function Frame({ holder }: { holder: { ctl: Controller | null } }) {
  useFrame(() => holder.ctl?.frame(performance.now()), 1);
  return null;
}

const dprFor = (level: GraphicsLevel) => Math.min(window.devicePixelRatio || 1, level === 3 ? 2 : 1.5);

/** Gives the browser a turn (input, paint) between long steps of the start-up. */
const yieldToMain = () => new Promise<void>((resolve) => window.setTimeout(resolve, 0));

export async function createEngine(initialLevel: GraphicsLevel): Promise<Engine> {
  const fail = () => useWorld.getState().fail();
  const canvas = document.createElement('canvas');
  canvas.className = 'world-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;outline:none;pointer-events:auto;';
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  const root = createRoot(canvas);
  await root.configure({
    gl: { antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: false },
    dpr: dprFor(initialLevel),
    frameloop: 'never',
    shadows: 'percentage',
    camera: { fov: 34, near: 0.1, far: 100, position: [0, 4, 10] },
    size: { width: 300, height: 200, top: 0, left: 0 },
  });
  const holder: { ctl: Controller | null } = { ctl: null };
  const store = root.render(
    <Boundary onError={fail}>
      <Frame holder={holder} />
    </Boundary>,
  );
  const { gl, scene, camera } = store.getState();
  gl.setClearColor(0x000000, 0);
  gl.debug.onShaderError = (_ctx: WebGLRenderingContext, _program: WebGLProgram, vs: WebGLShader, fs: WebGLShader) => {
    console.error('[world] shader error', gl.getContext().getShaderInfoLog(vs), gl.getContext().getShaderInfoLog(fs));
    fail();
  };
  // Let the page breathe between creating the context and building the world.
  await yieldToMain();
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    fail();
  });

  const ctl = new Controller(gl, scene, camera as THREE.PerspectiveCamera, initialLevel, coarse);
  holder.ctl = ctl;
  scene.add(ctl.root);
  // For screenshots and debugging only: ?debug=world exposes the store and the controller.
  if (new URLSearchParams(window.location.search).get('debug') === 'world') {
    (window as unknown as { __world: unknown }).__world = { useWorld, ctl, gl, scene, camera };
  }

  let pending = 4;
  ctl.onDirty = (n = 1) => {
    pending = Math.max(pending, n);
  };
  ctl.onCut = () => {
    // A cross-fade stands in for camera movement when motion is off.
    canvas.animate?.([{ opacity: 0.2 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
  };

  /** Draws one frame and waits for the GPU: true when that alone is too slow for smooth motion. */
  const frameIsCostly = () => {
    const ctx = gl.getContext();
    const pixel = new Uint8Array(4);
    // Reading a pixel back makes the browser finish everything drawn so far.
    const finish = () => ctx.readPixels(0, 0, 1, 1, ctx.RGBA, ctx.UNSIGNED_BYTE, pixel);
    finish();
    const start = performance.now();
    ctl.frame(start);
    finish();
    return performance.now() - start > SLOW_FRAME;
  };
  const monitor = new FrameMonitor(() => {
    const s = useWorld.getState();
    if (s.graphicsChoice === 'auto') s.degrade();
  }, frameIsCostly);

  /* ---------------- hosting: follow the most visible stage */
  let host: StageEntry | null = null;
  const resize = new ResizeObserver(() => {
    if (!host) return;
    const r = host.slot.getBoundingClientRect();
    store.getState().setSize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)));
    pending = Math.max(pending, 2);
  });

  const follow = () => {
    const next = primaryStage();
    if (next?.id !== host?.id) {
      if (host) resize.unobserve(host.slot);
      host = next;
      if (host) {
        host.slot.appendChild(canvas);
        resize.observe(host.slot);
        const r = host.slot.getBoundingClientRect();
        store.getState().setSize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)));
        useWorld.setState({ activeStage: host.id });
      } else {
        canvas.remove();
        useWorld.setState({ activeStage: null });
      }
    }
    if (host) ctl.setStage({ view: host.view, story: host.story, shiftX: host.shiftX, shiftY: host.shiftY }, false);
    pending = Math.max(pending, 2);
  };
  const offStages = subscribeStages(follow);
  follow();

  /* ---------------- pointer: tilt, light, tap to pick */
  let down: { x: number; y: number; t: number } | null = null;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = canvas.getBoundingClientRect();
    ctl.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
  };
  const onLeave = () => ctl.setPointer(0, 0);
  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const onUp = (e: PointerEvent) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || performance.now() - down.t > 700) return;
    down = null;
    const r = canvas.getBoundingClientRect();
    const hit = ctl.pick(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    const s = useWorld.getState();
    if (!host?.el.hasAttribute('data-pickable')) return;
    if (hit && s.selection && hit.kind === s.selection.kind && hit.id === s.selection.id) s.select(null);
    else s.select(hit);
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);

  /* ---------------- loop: render only when visible, and only as often as needed */
  let raf = 0;
  let readyOnce = false;
  let wasRunning = false;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (!host || document.hidden || host.ratio <= 0) {
      wasRunning = false;
      return;
    }
    const s = useWorld.getState();
    const animating = !s.paused && !s.reducedMotion && !s.calm;
    if (!(animating || pending > 0 || ctl.busy())) {
      wasRunning = false;
      return;
    }
    if (pending > 0) pending--;
    advance(now, true, store.getState());
    if (animating && wasRunning) monitor.frame(now);
    else monitor.reset(now);
    wasRunning = animating;
    if (!readyOnce) {
      readyOnce = true;
      useWorld.setState({ ready: true });
    }
  };
  // Compile the world's shaders without blocking the page (parallel compilation where the
  // browser offers it); the 2D world stays on screen until the first 3D frame.
  await yieldToMain();
  await gl.compileAsync(scene, camera).catch(() => undefined);
  raf = requestAnimationFrame(loop);

  return {
    setLevel(level) {
      store.getState().setDpr(dprFor(level));
      ctl.setLevel(level);
      pending = Math.max(pending, 2);
    },
    dispose() {
      cancelAnimationFrame(raf);
      offStages();
      resize.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      ctl.dispose();
      root.unmount();
      canvas.remove();
      useWorld.setState({ ready: false, activeStage: null });
    },
  };
}
