import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { overshootIntensity } from '../../content/facts';
import { CEILING_ORDER, NEED_ORDER } from '../../data/doughnut';
import { useWorld, type GraphicsLevel, type Selection, type ViewId, type WorldState } from '../../store/world';
import { POSES, STORY, easeInOutCubic, mixPose, poseToPosition, storyPose, type Pose, zoomOutForShift } from '../camera';
import { RING, SHELL, TAU, THETA0, TUBE, darkFlags, rng, sectorCenter, sectorOf } from '../layout';
import { CEILING_SHAPE, NEED_SHAPE, sampleShape, type ShapeId } from '../shapes';
import { makeParticleMaterial, makeShared } from './materials';
import { buildWorld, countsForLevel, type WorldObjects } from './objects';
import { Post } from './post';

/** Views where the world turns slowly by itself. */
const SPIN: Partial<Record<ViewId, true>> = { orbit: true, proof: true, about: true, act: true, sandbox: true };
/** Depth of field per view (level 3): stronger in close-ups, for the miniature look. */
const DOF: Partial<Record<ViewId, number>> = { dough: 1, forYou: 1, count: 1, hole: 0.6 };
/** How large a gathered figure is (share of half the frame height) and how high it floats. */
const FIGURE: Partial<Record<ViewId, { size: number; lift: number }>> = { count: { size: 0.44, lift: 0.2 } };

const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
function dampAngle(a: number, b: number, k: number, dt: number): number {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return a + d * (1 - Math.exp(-k * dt));
}

class Particles {
  readonly points: THREE.Points;
  readonly mat: THREE.ShaderMaterial;
  private from: THREE.BufferAttribute;
  private to: THREE.BufferAttribute;
  private dust: Float32Array;
  private shapeBuf: Float32Array;
  private mode: 'dust' | 'toShape' | 'shape' | 'toDust' = 'dust';
  private morph = 1;
  private hold = 0;
  spin = 0;

  constructor(
    readonly count: number,
    shared: ReturnType<typeof makeShared>,
  ) {
    const rand = rng(31);
    this.dust = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = rand() * TAU;
      const r = RING + SHELL + 0.25 + rand() * 1.2;
      const y = (rand() - 0.4) * 1.8 * (0.4 + rand() * 0.6);
      this.dust.set([r * Math.cos(a), y, r * Math.sin(a)], i * 3);
      seeds[i] = rand();
    }
    this.shapeBuf = new Float32Array(count * 3);
    const geo = new THREE.BufferGeometry();
    this.from = new THREE.BufferAttribute(this.dust.slice(), 3);
    this.to = new THREE.BufferAttribute(this.dust.slice(), 3);
    geo.setAttribute('position', this.from);
    geo.setAttribute('aTo', this.to);
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    this.mat = makeParticleMaterial(shared);
    this.points = new THREE.Points(geo, this.mat);
    this.points.frustumCulled = false;
  }

  get busy(): boolean {
    return this.mode !== 'dust';
  }

  /** Gathering into a shape or holding it: the camera focuses on the figure meanwhile. */
  get holding(): boolean {
    return this.mode === 'toShape' || this.mode === 'shape';
  }

  /** Gather into a shape facing the camera, then drift back to dust. */
  show(id: ShapeId, center: THREE.Vector3, right: THREE.Vector3, up: THREE.Vector3, fwd: THREE.Vector3, size: number): void {
    const local = sampleShape(id, this.count, 7);
    for (let i = 0; i < this.count; i++) {
      const x = local[i * 3] * size;
      const y = local[i * 3 + 1] * size;
      const z = local[i * 3 + 2] * size;
      this.shapeBuf[i * 3] = center.x + right.x * x + up.x * y + fwd.x * z;
      this.shapeBuf[i * 3 + 1] = center.y + right.y * x + up.y * y + fwd.y * z;
      this.shapeBuf[i * 3 + 2] = center.z + right.z * x + up.z * y + fwd.z * z;
    }
    // Leave from wherever the particles were headed.
    (this.from.array as Float32Array).set(this.mode === 'dust' || this.mode === 'toDust' ? this.dust : (this.to.array as Float32Array));
    (this.to.array as Float32Array).set(this.shapeBuf);
    this.from.needsUpdate = true;
    this.to.needsUpdate = true;
    this.mode = 'toShape';
    this.morph = 0;
    this.hold = 2.8;
  }

  toDust(): void {
    (this.from.array as Float32Array).set(this.to.array as Float32Array);
    (this.to.array as Float32Array).set(this.dust);
    this.from.needsUpdate = true;
    this.to.needsUpdate = true;
    this.mode = 'toDust';
    this.morph = 0;
  }

  update(dt: number, animate: boolean): void {
    if (animate) this.spin += dt * 0.05;
    const u = this.mat.uniforms;
    if (this.mode === 'toShape') {
      this.morph = Math.min(1, this.morph + dt / 1.5);
      u.uFromSpin.value = this.spin;
      u.uToSpin.value = 0;
      if (this.morph >= 1) this.mode = 'shape';
    } else if (this.mode === 'shape') {
      u.uFromSpin.value = 0;
      u.uToSpin.value = 0;
      this.hold -= dt;
      if (this.hold <= 0) this.toDust();
    } else if (this.mode === 'toDust') {
      this.morph = Math.min(1, this.morph + dt / 1.9);
      u.uFromSpin.value = 0;
      u.uToSpin.value = this.spin;
      if (this.morph >= 1) this.mode = 'dust';
    } else {
      u.uToSpin.value = this.spin;
    }
    u.uMorph.value = this.mode === 'shape' ? 1 : this.morph;
    u.uSettled.value = this.mode === 'dust' ? 1 : this.mode === 'shape' ? 0 : this.mode === 'toShape' ? 1 - this.morph : this.morph;
  }

  dispose(): void {
    this.points.geometry.dispose();
    this.mat.dispose();
  }
}

export interface StageTarget {
  view: ViewId;
  story: boolean;
  shiftX: number;
  shiftY: number;
}

/**
 * Owns the scene: builds it, follows the store, moves the camera and renders.
 * The R3F root mounts `root` and calls `frame()` once per rendered frame.
 */
export class Controller {
  readonly root = new THREE.Group();
  readonly shared = makeShared();
  private world: WorldObjects;
  private tilt = new THREE.Group();
  private hemi = new THREE.HemisphereLight(0xdff3ff, 0xe9d8b0, 0.7);
  private key = new THREE.DirectionalLight(0xfff1d6, 2.3);
  private rim = new THREE.DirectionalLight(0x9fd0ff, 0.5);
  private warm = new THREE.PointLight(0xffa860, 0, 5.5, 2);
  private particles: Particles;
  private post: Post | null = null;
  private env: THREE.Texture | null = null;
  private raycaster = new THREE.Raycaster();
  private unsub: Array<() => void> = [];

  private level: GraphicsLevel;
  private time = 0;
  private last = 0;
  private stage: StageTarget = { view: 'orbit', story: false, shiftX: 0, shiftY: 0 };
  private pose: Pose = { ...POSES.orbit };
  private flight: { from: Pose; to: Pose; t: number; dur: number } | null = null;
  private storyP = 0;
  private storyChapter = 0;
  private yaw = 0;
  private yawTarget: number | null = null;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private night = 0;
  private calm = 0;
  /** 0–1: how far the focus has moved from the world to a gathered figure. */
  private figureFocus = 0;
  private figureDist = 1;
  private short = new Array<number>(12).fill(0);
  private over = new Array<number>(9).fill(0);
  private shortTarget = new Array<number>(12).fill(0);
  private overTarget = new Array<number>(9).fill(0);
  private dataMoving = false;
  /** Called when something changes while the loop is idle (paused / reduced motion). */
  onDirty: (frames?: number) => void = () => {};
  /** Called on a view change that should cross-fade instead of fly. */
  onCut: () => void = () => {};

  constructor(
    private gl: THREE.WebGLRenderer,
    private scene: THREE.Scene,
    private camera: THREE.PerspectiveCamera,
    level: GraphicsLevel,
    coarse: boolean,
  ) {
    this.level = level;
    const counts = countsForLevel(level === 3 ? 3 : 2, coarse);
    this.world = buildWorld(this.shared, counts);
    this.tilt.add(this.world.group);
    this.root.add(this.tilt, this.world.stars, this.world.blob, this.world.catcher);

    this.key.position.set(3.5, 8, 3.5);
    const sc = this.key.shadow.camera;
    sc.left = -4.6;
    sc.right = 4.6;
    sc.top = 4.6;
    sc.bottom = -4.6;
    sc.near = 0.5;
    sc.far = 22;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.02;
    this.rim.position.set(-5, 2.5, -4);
    this.warm.position.set(0, -0.35, 0);
    this.root.add(this.hemi, this.key, this.rim, this.warm);

    this.particles = new Particles(level === 3 ? 9000 : coarse ? 2500 : 4500, this.shared);
    this.root.add(this.particles.points);

    // Neutral tone mapping keeps the clay colours as painted; ACES would bleach them.
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = 1;
    const pm = new THREE.PMREMGenerator(gl);
    this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    scene.environment = this.env;

    this.applyLevel(level);
    this.followStore();
  }

  /* ------------------------------------------------------------ store */

  private followStore(): void {
    const st = useWorld.getState();
    this.applyData(st, true);
    this.night = st.theme === 'dark' ? 1 : 0;
    this.calm = st.calm ? 1 : 0;
    this.unsub.push(
      useWorld.subscribe((s, prev) => {
        if (s.condition !== prev.condition || s.built !== prev.built) this.applyData(s, false);
        if (s.selection !== prev.selection) this.onSelect(s.selection);
        if (s.celebrate !== prev.celebrate && this.animating()) this.burst('doughnut');
        if (s.figureKey !== prev.figureKey && s.figure && this.animating()) this.burst(s.figure);
        if (s.storyProgress !== prev.storyProgress && this.stage.story) {
          const chapter = Math.round(s.storyProgress * (STORY.length - 1));
          if (this.stillMode() && chapter !== this.storyChapter) this.onCut();
          this.storyChapter = chapter;
        }
        this.onDirty(2);
      }),
    );
  }

  private animating(): boolean {
    const s = useWorld.getState();
    return !s.paused && !s.reducedMotion && !s.calm;
  }

  /** Paused or reduced motion: changes jump (with a cross-fade) instead of moving. */
  private stillMode(): boolean {
    const s = useWorld.getState();
    return s.paused || s.reducedMotion;
  }

  private applyData(s: WorldState, instant: boolean): void {
    NEED_ORDER.forEach((id, k) => {
      const on = !s.built || s.built.needs.includes(id);
      this.shared.uNeedOn.value[k] = on ? 1 : 0;
      this.shortTarget[k] = s.condition.shortfall[id];
    });
    CEILING_ORDER.forEach((id, j) => {
      const on = !s.built || s.built.ceilings.includes(id);
      this.shared.uCeilOn.value[j] = on ? 1 : 0;
      this.overTarget[j] = overshootIntensity(s.condition.overshoot[id]);
    });
    this.world.setLit(darkFlags(this.world.props, this.shortTarget));
    const sorted = [...this.shortTarget].sort((a, b) => a - b);
    (this.world.motesMat.uniforms.uFrac as { value: number }).value = (sorted[5] + sorted[6]) / 2;
    if (instant || this.stillMode()) {
      this.short = [...this.shortTarget];
      this.over = [...this.overTarget];
      this.dataMoving = false;
    } else {
      this.dataMoving = true;
    }
    this.pushData();
  }

  private pushData(): void {
    for (let k = 0; k < 12; k++) this.shared.uShort.value[k] = this.short[k];
    for (let j = 0; j < 9; j++) this.shared.uOver.value[j] = this.over[j];
  }

  private onSelect(sel: Selection): void {
    if (!sel) {
      this.shared.uSel.value.set(0, 0);
      this.yawTarget = null;
      return;
    }
    const isNeed = sel.kind === 'need';
    const index = isNeed ? NEED_ORDER.indexOf(sel.id) : CEILING_ORDER.indexOf(sel.id);
    this.shared.uSel.value.set(isNeed ? 1 : 2, index);
    // Turn the chosen sector towards the camera.
    const center = sectorCenter(index, isNeed ? 12 : 9);
    const camTheta = Math.atan2(Math.cos(this.pose.az), Math.sin(this.pose.az));
    this.yawTarget = center - camTheta;
    if (this.animating()) this.burst(isNeed ? NEED_SHAPE[sel.id] : CEILING_SHAPE[sel.id]);
  }

  private burst(shape: ShapeId): void {
    const cam = this.camera;
    const target = new THREE.Vector3(...this.pose.target);
    const center = target.clone().lerp(cam.position, 0.3);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(cam.quaternion);
    const d = center.distanceTo(cam.position);
    const half = d * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
    const fig = FIGURE[this.stage.view] ?? { size: 0.3, lift: 0.35 };
    center.addScaledVector(up, half * fig.lift);
    this.figureDist = center.distanceTo(cam.position);
    this.particles.show(shape, center, right, up, fwd, half * fig.size);
    this.onDirty(2);
  }

  /* ------------------------------------------------------------ stage, level, input */

  setStage(t: StageTarget, cut: boolean): void {
    const changed = t.view !== this.stage.view || t.story !== this.stage.story;
    this.stage = t;
    if (!changed) return;
    if (t.story) {
      this.flight = null;
      return;
    }
    if (cut || this.stillMode()) {
      this.flight = null;
      this.pose = { ...POSES[t.view] };
      this.onCut();
    } else {
      this.flight = { from: { ...this.pose }, to: POSES[t.view], t: 0, dur: 1.6 };
    }
    this.onDirty(2);
  }

  setLevel(level: GraphicsLevel): void {
    if (level === this.level) return;
    this.level = level;
    this.applyLevel(level);
    this.onDirty(2);
  }

  private applyLevel(level: GraphicsLevel): void {
    const full = level === 3;
    this.gl.shadowMap.enabled = full;
    this.key.castShadow = full;
    this.world.setShadows(full);
    this.shared.uGlow.value = full ? 1.8 : 1;
    if (full && !this.post) this.post = new Post();
    if (!full && this.post) {
      this.post.dispose();
      this.post = null;
    }
    this.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (!m) return;
      (Array.isArray(m) ? m : [m]).forEach((x) => (x.needsUpdate = true));
    });
  }

  setPointer(x: number, y: number): void {
    this.pointer.tx = x;
    this.pointer.ty = y;
  }

  /** Tap at normalised device coordinates: returns what was hit and makes the ground spring. */
  pick(ndcX: number, ndcY: number): Selection {
    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);
    const hitPlanet = this.raycaster.intersectObject(this.world.planet, false)[0];
    const toLocal = (p: THREE.Vector3) => this.world.group.worldToLocal(p.clone());
    if (hitPlanet) {
      const p = toLocal(hitPlanet.point);
      this.shared.uRipple.value.set(p.x, p.y, p.z, this.time);
      this.onDirty(2);
      return { kind: 'need', id: NEED_ORDER[sectorOf(Math.atan2(p.z, p.x), 12)] };
    }
    for (const hit of this.raycaster.intersectObject(this.world.shell, false)) {
      const p = toLocal(hit.point);
      const phi = Math.atan2(p.y, Math.hypot(p.x, p.z) - RING);
      if (phi > 2.45 || phi < -0.6) continue;
      return { kind: 'ceiling', id: CEILING_ORDER[sectorOf(Math.atan2(p.z, p.x), 9)] };
    }
    return null;
  }

  /** True while something is still moving towards its target, even when paused (e.g. a cut fade). */
  busy(): boolean {
    return this.flight !== null || this.particles.busy || this.dataMoving;
  }

  /* ------------------------------------------------------------ frame */

  frame(now: number): void {
    const dt = this.last ? Math.min(0.1, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    const st = useWorld.getState();
    const anim = this.animating();
    const still = this.stillMode();
    if (anim) this.time += dt;
    this.shared.uTime.value = this.time;

    // Theme and calm fade (instant when still).
    const nightT = st.theme === 'dark' ? 1 : 0;
    const calmT = st.calm ? 1 : 0;
    this.night = still ? nightT : damp(this.night, nightT, 3, dt);
    this.calm = still ? calmT : damp(this.calm, calmT, 3, dt);
    this.shared.uNight.value = this.night;
    this.shared.uCalm.value = this.calm;

    if (this.dataMoving) {
      let moving = false;
      for (let k = 0; k < 12; k++) {
        this.short[k] = damp(this.short[k], this.shortTarget[k], 4, dt);
        if (Math.abs(this.short[k] - this.shortTarget[k]) > 0.002) moving = true;
      }
      for (let j = 0; j < 9; j++) {
        this.over[j] = damp(this.over[j], this.overTarget[j], 4, dt);
        if (Math.abs(this.over[j] - this.overTarget[j]) > 0.002) moving = true;
      }
      this.dataMoving = moving;
      this.pushData();
    }

    this.lights(dt, still);
    this.particles.update(dt, anim);
    this.figureFocus = damp(this.figureFocus, this.particles.holding ? 1 : 0, 2.5, dt);
    if (anim) this.world.update(this.time);

    // World yaw: turn towards a selection, spin slowly in some views, otherwise settle.
    if (this.yawTarget !== null) this.yaw = still ? this.yawTarget : dampAngle(this.yaw, this.yawTarget, 2.2, dt);
    else if (SPIN[this.stage.view] && anim && !this.stage.story) this.yaw += dt * 0.03;
    else if (!this.stage.story || this.stage.view !== 'orbit') this.yaw = still ? 0 : dampAngle(this.yaw, 0, 1.2, dt);
    this.world.group.rotation.y = -this.yaw;

    // Pointer: tilt the world a little and lean the light (mouse only; nothing when still).
    const p = this.pointer;
    const k = still ? 0 : 1;
    p.x = damp(p.x, p.tx * k, 4, dt);
    p.y = damp(p.y, p.ty * k, 4, dt);
    this.tilt.rotation.x = p.y * 0.07;
    this.tilt.rotation.z = -p.x * 0.05;

    this.updateCamera(dt, st, still);
    this.render();
  }

  private lights(dt: number, still: boolean): void {
    const n = this.night;
    const c = this.calm;
    const day = { sky: new THREE.Color(0xdff3ff), ground: new THREE.Color(0xe9d8b0), key: new THREE.Color(0xfff1d6) };
    const nightC = { sky: new THREE.Color(0x2a3d66), ground: new THREE.Color(0x0b0f1a), key: new THREE.Color(0x9fb7ff) };
    this.hemi.color.copy(day.sky).lerp(nightC.sky, n);
    this.hemi.groundColor.copy(day.ground).lerp(nightC.ground, n);
    this.hemi.intensity = (0.7 - 0.3 * n) * (1 + 0.35 * c);
    this.key.color.copy(day.key).lerp(nightC.key, n);
    this.key.intensity = (2.3 - 1.2 * n) * (1 - 0.45 * c);
    this.rim.intensity = 0.5 - 0.2 * n;
    this.warm.intensity = n * 7 * (1 - 0.6 * c);
    this.scene.environmentIntensity = 0.32 - 0.22 * n;
    // The sun stands high, so the shadow falls under the world; the pointer leans it a little.
    const lx = 3.5 + this.pointer.x * 2.4;
    const lz = 3.5 - this.pointer.y * 1.6;
    this.key.position.set(still ? 3.5 : lx, 8, still ? 3.5 : lz);
    void dt;
  }

  private updateCamera(dt: number, st: WorldState, still: boolean): void {
    const cam = this.camera;
    const aspect = cam.aspect || 1;
    if (this.stage.story) {
      if (still) {
        const chapter = Math.round(st.storyProgress * (STORY.length - 1));
        this.pose = { ...POSES[STORY[chapter]] };
      } else {
        this.storyP = damp(this.storyP, st.storyProgress, 5, dt);
        this.pose = storyPose(this.storyP);
      }
    } else if (this.flight) {
      const f = this.flight;
      f.t += dt / f.dur;
      this.pose = mixPose(f.from, f.to, easeInOutCubic(Math.min(1, f.t)));
      if (f.t >= 1) this.flight = null;
    } else {
      this.pose = { ...POSES[this.stage.view] };
    }

    // A small parallax orbit with the pointer.
    const pose: Pose = { ...this.pose, az: this.pose.az + this.pointer.x * 0.06, el: this.pose.el + this.pointer.y * 0.035 };
    const [x, y, z] = poseToPosition(pose, aspect, zoomOutForShift(this.stage.shiftX));
    cam.position.set(x, y, z);
    cam.up.set(0, 1, 0);
    cam.lookAt(pose.target[0], pose.target[1], pose.target[2]);
    if (Math.abs(cam.fov - pose.fov) > 0.01) cam.fov = pose.fov;
    cam.near = 0.1;
    cam.far = 100;
    const size = this.gl.getSize(new THREE.Vector2());
    if (this.stage.shiftX || this.stage.shiftY) cam.setViewOffset(size.x, size.y, -this.stage.shiftX * size.x, this.stage.shiftY * size.y, size.x, size.y);
    else if (cam.view) cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }

  private render(): void {
    const pr = this.gl.getPixelRatio();
    this.particles.mat.uniforms.uPixel.value = pr;
    (this.world.motesMat.uniforms.uPixel as { value: number }).value = pr;
    if (this.post) {
      const target = new THREE.Vector3(...this.pose.target);
      const worldDist = this.camera.position.distanceTo(target);
      const f = this.figureFocus;
      this.post.render(this.gl, this.scene, this.camera, {
        time: this.time,
        // Rack focus: while particles hold a figure, the figure is sharp and the world softens.
        focus: worldDist + (this.figureDist - worldDist) * f,
        dof: (DOF[this.stage.story ? 'orbit' : this.stage.view] ?? 0.3) * (1 - this.calm) * (1 - 0.5 * f),
        bloom: 0.5 + this.night * 0.2,
        grain: this.stillMode() ? 0 : 0.03,
      });
    } else {
      this.gl.setRenderTarget(null);
      this.gl.render(this.scene, this.camera);
    }
  }

  dispose(): void {
    this.unsub.forEach((u) => u());
    this.world.dispose();
    this.particles.dispose();
    this.post?.dispose();
    this.env?.dispose();
    this.scene.environment = null;
  }
}

export { TUBE, THETA0 };
