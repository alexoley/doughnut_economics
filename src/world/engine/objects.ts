import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RING, SHELL, TAU, TUBE, makeProps, rng, torusNormal, torusPoint, type Prop } from '../layout';
import { makeHouseMaterial, makeHoleFloorMaterial, makeHoleMaterial, makeMotesMaterial, makePlanetMaterial, makeShellMaterial, makeStarsMaterial, makeBlobShadowMaterial, withRipple, type Shared } from './materials';

/** Everything that lives on the planet, built once from the shared layout. */

function colorize(g: THREE.BufferGeometry, hex: number, part: number): THREE.BufferGeometry {
  const n = g.attributes.position.count;
  const c = new THREE.Color(hex);
  const colors = new Float32Array(n * 3);
  const parts = new Float32Array(n).fill(part);
  for (let i = 0; i < n; i++) c.toArray(colors, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.setAttribute('aPart', new THREE.BufferAttribute(parts, 1));
  return g;
}

function houseGeometry(): THREE.BufferGeometry {
  const body = new THREE.BoxGeometry(1, 0.72, 1).translate(0, 0.36, 0);
  const roof = new THREE.ConeGeometry(0.78, 0.5, 4, 1).rotateY(Math.PI / 4).translate(0, 0.97, 0);
  const g = mergeGeometries([colorize(body, 0xf7f0e2, 0), colorize(roof, 0xffffff, 1)]);
  return g.scale(0.07, 0.07, 0.07);
}

function coniferGeometry(): THREE.BufferGeometry {
  const trunk = new THREE.CylinderGeometry(0.07, 0.09, 0.35, 5).translate(0, 0.17, 0);
  const crown = new THREE.ConeGeometry(0.42, 1.1, 7).translate(0, 0.85, 0);
  const g = mergeGeometries([colorize(trunk, 0x7a5236, 0), colorize(crown, 0xffffff, 1)]);
  return g.scale(0.085, 0.085, 0.085);
}

function roundTreeGeometry(): THREE.BufferGeometry {
  const trunk = new THREE.CylinderGeometry(0.07, 0.09, 0.45, 5).translate(0, 0.22, 0);
  const crown = new THREE.IcosahedronGeometry(0.42, 0).translate(0, 0.72, 0);
  // The icosahedron has no index; merge needs both alike.
  const g = mergeGeometries([colorize(trunk.toNonIndexed(), 0x7a5236, 0), colorize(crown, 0xffffff, 1)]);
  return g.scale(0.085, 0.085, 0.085);
}

function towerGeometry(): THREE.BufferGeometry {
  const pole = new THREE.CylinderGeometry(0.035, 0.07, 1.5, 6).translate(0, 0.75, 0);
  const head = new THREE.BoxGeometry(0.12, 0.12, 0.22).translate(0, 1.52, 0.02);
  const g = mergeGeometries([colorize(pole, 0xf4f1ea, 0), colorize(head, 0xe8e3d8, 0)]);
  return g.scale(0.11, 0.11, 0.11);
}

function bladesGeometry(): THREE.BufferGeometry {
  const parts = [0, 1, 2].map((i) => new THREE.BoxGeometry(0.06, 0.7, 0.015).translate(0, 0.38, 0).rotateZ((i * TAU) / 3));
  return mergeGeometries(parts).scale(0.11, 0.11, 0.11);
}

function cloudGeometry(): THREE.BufferGeometry {
  const rand = rng(5);
  const puffs = Array.from({ length: 6 }, (_, i) =>
    new THREE.IcosahedronGeometry(0.16 + rand() * 0.1, 1).translate((i - 2.5) * 0.11, rand() * 0.06, (rand() - 0.5) * 0.12),
  );
  return mergeGeometries(puffs);
}

const up = new THREE.Vector3(0, 1, 0);
const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpQ2 = new THREE.Quaternion();
const tmpP = new THREE.Vector3();
const tmpN = new THREE.Vector3();
const tmpS = new THREE.Vector3();

/** Matrix that stands an object on the surface at (theta, phi), turned by yaw around the local up. */
export function surfaceMatrix(theta: number, phi: number, yaw: number, scale: THREE.Vector3, lift = 0, out = tmpM): THREE.Matrix4 {
  const [px, py, pz] = torusPoint(theta, phi, TUBE, lift - 0.004);
  const [nx, ny, nz] = torusNormal(theta, phi);
  tmpP.set(px, py, pz);
  tmpN.set(nx, ny, nz);
  tmpQ.setFromUnitVectors(up, tmpN);
  tmpQ2.setFromAxisAngle(up, yaw);
  tmpQ.multiply(tmpQ2);
  return out.compose(tmpP, tmpQ, scale);
}

export interface PlanetCounts {
  houses: number;
  trees: number;
  mills: number;
  people: number;
  clouds: number;
}

export function countsForLevel(level: 2 | 3, coarse: boolean): PlanetCounts {
  if (level === 3) return { houses: 2400, trees: 3400, mills: 24, people: 260, clouds: 9 };
  if (coarse) return { houses: 900, trees: 1200, mills: 12, people: 120, clouds: 6 };
  return { houses: 1400, trees: 1900, mills: 18, people: 180, clouds: 7 };
}

const ROOFS = [0xd2694a, 0xc4573f, 0x7d8fa8, 0x3f6e8c, 0xb98a4e];
const GREENS = [0x3f9a68, 0x4fae72, 0x2f8a5e, 0x67b979, 0x8cc47a];

export function buildWorld(shared: Shared, counts: PlanetCounts) {
  const group = new THREE.Group();
  const disposables: Array<{ dispose(): void }> = [];
  const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

  // Planet.
  const planetGeo = keep(new THREE.TorusGeometry(RING, TUBE, 72, 220).rotateX(-Math.PI / 2));
  const planet = new THREE.Mesh(planetGeo, keep(makePlanetMaterial(shared)));
  planet.name = 'planet';
  group.add(planet);

  // Shell (the ceiling).
  const shellGeo = keep(new THREE.TorusGeometry(RING, SHELL, 64, 200).rotateX(-Math.PI / 2));
  const shell = new THREE.Mesh(shellGeo, keep(makeShellMaterial(shared)));
  shell.name = 'shell';
  shell.renderOrder = 10;
  group.add(shell);

  // The hole: a well below the inner rim, and its floor.
  const holeR = RING - TUBE;
  const well = new THREE.Mesh(keep(new THREE.CylinderGeometry(holeR + 0.02, holeR * 0.7, 0.95, 64, 1, true).translate(0, -0.47, 0)), keep(makeHoleMaterial(shared)));
  group.add(well);
  const floor = new THREE.Mesh(keep(new THREE.CircleGeometry(holeR * 0.72, 48).rotateX(-Math.PI / 2).translate(0, -0.93, 0)), keep(makeHoleFloorMaterial(shared)));
  group.add(floor);

  const MOTES = 420;
  const rand = rng(17);
  const motePos = new Float32Array(MOTES * 3);
  const moteSeed = new Float32Array(MOTES);
  const moteIdx = new Float32Array(MOTES);
  for (let i = 0; i < MOTES; i++) {
    const r = Math.sqrt(rand()) * (holeR - 0.15);
    const a = rand() * TAU;
    motePos.set([r * Math.cos(a), -0.1 - rand() * 0.75, r * Math.sin(a)], i * 3);
    moteSeed[i] = rand();
    moteIdx[i] = i;
  }
  const moteGeo = keep(new THREE.BufferGeometry());
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute('aSeed', new THREE.BufferAttribute(moteSeed, 1));
  moteGeo.setAttribute('aIndex', new THREE.BufferAttribute(moteIdx, 1));
  const motesMat = keep(makeMotesMaterial(shared, MOTES));
  const motes = new THREE.Points(moteGeo, motesMat);
  motes.frustumCulled = false;
  group.add(motes);

  // Props from the shared layout.
  const props = makeProps({ houses: counts.houses, trees: counts.trees, mills: counts.mills }, 7);
  const houses = props.filter((p) => p.kind === 'house');
  const trees = props.filter((p) => p.kind === 'tree');
  const mills = props.filter((p) => p.kind === 'mill');

  const houseMat = keep(makeHouseMaterial(shared));
  const houseMesh = new THREE.InstancedMesh(keep(houseGeometry()), houseMat, houses.length);
  const lit = new Float32Array(houses.length).fill(1);
  const litAttr = new THREE.InstancedBufferAttribute(lit, 1);
  houseMesh.geometry.setAttribute('aLit', litAttr);
  const col = new THREE.Color();
  houses.forEach((p, i) => {
    const tall = p.rank > 0.25 && p.rank < 0.75 && p.tint > 0.82 ? 1.7 : 1;
    tmpS.set(p.scale, p.scale * tall, p.scale);
    houseMesh.setMatrixAt(i, surfaceMatrix(p.theta, p.phi, p.yaw, tmpS));
    houseMesh.setColorAt(i, col.setHex(ROOFS[Math.floor(p.tint * ROOFS.length)]));
  });
  houseMesh.castShadow = true;
  group.add(houseMesh);

  const treeMat = keep(withRipple(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true, envMapIntensity: 0.4 }), shared, 'tree'));
  const conifers = trees.filter((_, i) => i % 2 === 0);
  const rounds = trees.filter((_, i) => i % 2 === 1);
  const treeMeshes = [
    { list: conifers, geo: coniferGeometry() },
    { list: rounds, geo: roundTreeGeometry() },
  ].map(({ list, geo }) => {
    const m = new THREE.InstancedMesh(keep(geo), treeMat, list.length);
    list.forEach((p, i) => {
      tmpS.setScalar(p.scale);
      m.setMatrixAt(i, surfaceMatrix(p.theta, p.phi, p.yaw, tmpS));
      m.setColorAt(i, col.setHex(GREENS[Math.floor(p.tint * GREENS.length)]));
    });
    m.castShadow = true;
    group.add(m);
    return m;
  });

  const towerMat = keep(withRipple(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true }), shared, 'tower'));
  const towers = new THREE.InstancedMesh(keep(towerGeometry()), towerMat, mills.length);
  const bladeMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
  const blades = new THREE.InstancedMesh(keep(bladesGeometry()), bladeMat, mills.length);
  const hubs: Array<{ pos: THREE.Vector3; q: THREE.Quaternion; scale: THREE.Vector3; speed: number }> = [];
  mills.forEach((p, i) => {
    tmpS.setScalar(p.scale);
    const m = surfaceMatrix(p.theta, p.phi, p.yaw, tmpS, 0, new THREE.Matrix4());
    towers.setMatrixAt(i, m);
    // The rotor sits on the front of the nacelle (local y 1.52, z 0.14 before the 0.11 scale).
    const pos = new THREE.Vector3(0, 1.52 * 0.11, 0.14 * 0.11).applyMatrix4(m);
    const q = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    m.decompose(new THREE.Vector3(), q, scale);
    hubs.push({ pos, q, scale, speed: 0.8 + p.tint * 0.9 });
  });
  towers.castShadow = true;
  blades.castShadow = true;
  group.add(towers, blades);

  // People: tiny figures pottering around houses.
  const people = new THREE.InstancedMesh(
    keep(new THREE.CapsuleGeometry(0.011, 0.02, 2, 6).translate(0, 0.022, 0)),
    keep(withRipple(new THREE.MeshStandardMaterial({ roughness: 0.7 }), shared, 'people')),
    counts.people,
  );
  const walkers = Array.from({ length: counts.people }, (_, i) => {
    const home = houses[Math.floor(rand() * houses.length)] ?? houses[0];
    people.setColorAt(i, col.setHSL(rand(), 0.55, 0.55));
    return { home, r: 0.03 + rand() * 0.05, speed: (0.2 + rand() * 0.5) * (rand() < 0.5 ? -1 : 1), phase: rand() * TAU };
  });
  group.add(people);

  // Rail and trains on the ring's crest.
  const rail = new THREE.Mesh(
    keep(new THREE.TorusGeometry(RING, 0.006, 4, 256).rotateX(-Math.PI / 2).translate(0, TUBE + 0.006, 0)),
    keep(new THREE.MeshStandardMaterial({ color: 0x6b5f52, roughness: 0.6, metalness: 0.2 })),
  );
  group.add(rail);
  const CARS = 12;
  const cars = new THREE.InstancedMesh(
    keep(new THREE.BoxGeometry(0.045, 0.032, 0.095).translate(0, 0.022, 0)),
    keep(new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.1 })),
    CARS,
  );
  const carColors = [0xd94f3d, 0x2f6fb0, 0xe9b43c];
  for (let i = 0; i < CARS; i++) cars.setColorAt(i, col.setHex(carColors[Math.floor(i / 4)]));
  cars.castShadow = true;
  group.add(cars);

  // Clouds above the land.
  const clouds = new THREE.InstancedMesh(keep(cloudGeometry()), keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true })), counts.clouds);
  const cloudData = Array.from({ length: counts.clouds }, () => ({
    theta: rand() * TAU,
    phi: 0.6 + rand() * 1.3,
    speed: 0.012 + rand() * 0.02,
    scale: 0.45 + rand() * 0.4,
  }));
  clouds.castShadow = true;
  group.add(clouds);

  // Ground shadow (soft blob) for when real shadows are off; a shadow catcher for when they are on.
  const blob = new THREE.Mesh(keep(new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2).translate(0, -1.02, 0)), keep(makeBlobShadowMaterial(shared)));
  const catcherMat = keep(new THREE.ShadowMaterial({ opacity: 0.16 }));
  const catcher = new THREE.Mesh(keep(new THREE.PlaneGeometry(16, 16).rotateX(-Math.PI / 2).translate(0, -1.0, 0)), catcherMat);
  catcher.receiveShadow = true;

  // Stars, far away (dark theme only).
  const STARS = 700;
  const starPos = new Float32Array(STARS * 3);
  const starSeed = new Float32Array(STARS);
  for (let i = 0; i < STARS; i++) {
    const u = rand() * 2 - 1;
    const a = rand() * TAU;
    const s = Math.sqrt(1 - u * u);
    starPos.set([30 * s * Math.cos(a), 30 * u, 30 * s * Math.sin(a)], i * 3);
    starSeed[i] = rand();
  }
  const starGeo = keep(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('aSeed', new THREE.BufferAttribute(starSeed, 1));
  const starsMat = keep(makeStarsMaterial(shared));
  const stars = new THREE.Points(starGeo, starsMat);
  stars.frustumCulled = false;

  planet.castShadow = true;
  planet.receiveShadow = true;

  const bladeM = new THREE.Matrix4();
  const bladeQ = new THREE.Quaternion();
  const spinQ = new THREE.Quaternion();
  const zAxis = new THREE.Vector3(0, 0, 1);

  /** Animate everything that moves; t is world time (frozen while paused). */
  function update(t: number) {
    hubs.forEach((h, i) => {
      spinQ.setFromAxisAngle(zAxis, t * h.speed);
      bladeQ.copy(h.q).multiply(spinQ);
      blades.setMatrixAt(i, bladeM.compose(h.pos, bladeQ, h.scale));
    });
    blades.instanceMatrix.needsUpdate = true;

    walkers.forEach((w, i) => {
      const a = w.phase + t * w.speed;
      const rho = RING + TUBE * Math.cos(w.home.phi);
      const theta = w.home.theta + (Math.cos(a) * w.r) / rho;
      const phi = w.home.phi + (Math.sin(a) * w.r) / TUBE;
      tmpS.setScalar(1);
      people.setMatrixAt(i, surfaceMatrix(theta, phi, a, tmpS, Math.abs(Math.sin(t * 6 + i)) * 0.004));
    });
    people.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < CARS; i++) {
      const train = Math.floor(i / 4);
      const theta = train * (TAU / 3) + t * 0.07 * (train === 1 ? -1 : 1) - (i % 4) * 0.046 * (train === 1 ? -1 : 1);
      tmpS.setScalar(1);
      cars.setMatrixAt(i, surfaceMatrix(theta, Math.PI / 2, -theta, tmpS, 0.004));
    }
    cars.instanceMatrix.needsUpdate = true;

    cloudData.forEach((c, i) => {
      const theta = c.theta + t * c.speed;
      tmpS.setScalar(c.scale);
      clouds.setMatrixAt(i, surfaceMatrix(theta, c.phi, theta * 0.5, tmpS, 0.36));
    });
    clouds.instanceMatrix.needsUpdate = true;
  }

  /** Dark windows: 1 = lit, 0 = dark, per house. */
  function setLit(flags: Uint8Array) {
    // flags are over `props`; houses keep their order inside `props`.
    let h = 0;
    props.forEach((p, i) => {
      if (p.kind !== 'house') return;
      lit[h++] = flags[i] ? 0 : 1;
    });
    litAttr.needsUpdate = true;
  }

  function setShadows(on: boolean) {
    blob.visible = !on;
    catcher.visible = on;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose());
    [houseMesh, ...treeMeshes, towers, blades, people, cars, clouds].forEach((m) => m.dispose());
  }

  return { group, planet, shell, motes, motesMat, blob, catcher, stars, props, update, setLit, setShadows, dispose };
}

export type WorldObjects = ReturnType<typeof buildWorld>;
export type { Prop };
