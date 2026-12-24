import * as THREE from 'three';
import { LAKES, RING, SHELL, TUBE } from '../layout';

/**
 * Every custom look in the world: glazed clay planet, glass shell with cracks,
 * houses whose windows light up or go dark, the hole, particles and stars.
 * All procedural (no textures to download).
 */

/** Uniforms shared by several materials, updated once per frame. */
export function makeShared() {
  return {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uCalm: { value: 0 },
    uShort: { value: new Array<number>(12).fill(0) },
    uNeedOn: { value: new Array<number>(12).fill(1) },
    uOver: { value: new Array<number>(9).fill(0) },
    uCeilOn: { value: new Array<number>(9).fill(1) },
    /** x: 0 none, 1 need, 2 ceiling; y: index. */
    uSel: { value: new THREE.Vector2(0, 0) },
    /** xyz: origin (object space), w: start time. */
    uRipple: { value: new THREE.Vector4(0, 0, 0, -100) },
    uLakes: { value: LAKES.map((l) => new THREE.Vector3(l.theta, l.phi, l.radius)) },
    /** Strength of emissive light (window glow, cracks); higher where bloom is on. */
    uGlow: { value: 1 },
  };
}
export type Shared = ReturnType<typeof makeShared>;

const CONSTS = /* glsl */ `
const float RING = ${RING.toFixed(4)};
const float TUBE = ${TUBE.toFixed(4)};
const float SHELL_R = ${SHELL.toFixed(4)};
const float TAU = 6.28318530718;
const float THETA0 = -1.57079632679;
`;

/** The surface springs back after a tap: a damped wave from the tapped point. */
const RIPPLE = /* glsl */ `
uniform float uTime;
uniform vec4 uRipple;
float rippleAt(vec3 p) {
  float rt = uTime - uRipple.w;
  float rd = distance(p, uRipple.xyz);
  return (rt > 0.0 && rt < 3.0) ? 0.05 * exp(-rt * 1.7) * sin(rd * 13.0 - rt * 10.0) * exp(-rd * 1.5) : 0.0;
}
`;

/** Instanced props (houses, trees, people) ride the same wave as the ground under them. */
const PROJECT_WITH_RIPPLE = /* glsl */ `
vec4 mvPosition = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  vec3 iOrigin = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec3 iUp = normalize((instanceMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  mvPosition = instanceMatrix * mvPosition;
  mvPosition.xyz += iUp * rippleAt(iOrigin);
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
`;

export function withRipple<M extends THREE.Material>(m: M, shared: Shared, key: string): M {
  const prev = m.onBeforeCompile.bind(m);
  m.onBeforeCompile = (shader, renderer) => {
    prev(shader, renderer);
    shader.uniforms.uTime = shared.uTime;
    shader.uniforms.uRipple = shared.uRipple;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${RIPPLE}`)
      .replace('#include <project_vertex>', PROJECT_WITH_RIPPLE);
  };
  const prevKey = m.customProgramCacheKey.bind(m);
  m.customProgramCacheKey = () => `${prevKey()}-ripple-${key}`;
  return m;
}

/** Hash and value noise (after Dave Hoskins' "hash without sine", MIT). */
const NOISE = /* glsl */ `
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x), u.y),
    mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x), u.y),
    u.z);
}
`;

/** Distance to the nearest Voronoi edge, periodic in x (after Inigo Quilez, MIT). */
const VORONOI = /* glsl */ `
vec2 cellHash(vec2 c, float period) { c.x = mod(c.x, period); return hash22(c); }
float voronoiEdge(vec2 x, float period) {
  vec2 n = floor(x);
  vec2 f = fract(x);
  vec2 mg = vec2(0.0);
  vec2 mr = vec2(0.0);
  float md = 8.0;
  for (int j = -1; j <= 1; j++)
  for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j));
    vec2 r = g + cellHash(n + g, period) - f;
    float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  md = 8.0;
  for (int j = -2; j <= 2; j++)
  for (int i = -2; i <= 2; i++) {
    vec2 g = mg + vec2(float(i), float(j));
    vec2 r = g + cellHash(n + g, period) - f;
    if (dot(mr - r, mr - r) > 0.00001) md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
  }
  return md;
}
`;

const PLANET_HEAD = /* glsl */ `
${CONSTS}
${NOISE}
uniform float uTime;
uniform float uNight;
uniform float uCalm;
uniform float uGlow;
uniform float uShort[12];
uniform float uNeedOn[12];
uniform vec2 uSel;
uniform vec3 uLakes[6];
varying vec3 vObj;

float wrapPi(float a) { return atan(sin(a), cos(a)); }

void planetSurface(inout vec3 col, out float rough, out vec3 emit) {
  float th = atan(vObj.z, vObj.x);
  vec2 q = vec2(length(vObj.xz) - RING, vObj.y);
  float ph = atan(q.y, q.x);
  float aph = abs(ph);
  float a = fract((th - THETA0) / TAU);
  float fk = floor(a * 12.0);
  int k = int(fk);
  float s = uShort[k];
  float on = uNeedOn[k];
  float n1 = vnoise(vObj * 4.0);
  float n2 = vnoise(vObj * 13.0);
  float rho = RING + TUBE * cos(ph);

  // Land: a patchwork of fields.
  vec2 cell = vec2(floor(a * 64.0), floor(ph * 6.5));
  float h = hash12(vec2(mod(cell.x, 64.0), cell.y));
  vec3 land = h < 0.3 ? vec3(0.50, 0.78, 0.56) : h < 0.55 ? vec3(0.66, 0.82, 0.48) : h < 0.82 ? vec3(0.40, 0.68, 0.50) : vec3(0.83, 0.84, 0.56);
  land *= 0.9 + 0.18 * n2;
  float furrow = 0.5 + 0.5 * sin((a * 64.0 * 6.0 + ph * 9.0) * 6.2831);
  land *= 1.0 - 0.06 * furrow * step(0.55, h) * step(h, 0.82);

  vec3 sand = vec3(0.93, 0.80, 0.57) * (0.93 + 0.12 * n1);
  vec3 glaze = vec3(0.16, 0.50, 0.58) * (0.88 + 0.2 * n1);

  float landW = smoothstep(0.2, 0.36, ph) * (1.0 - smoothstep(2.12, 2.28, ph));
  float foundW = smoothstep(2.12, 2.28, aph);
  col = glaze;
  rough = 0.22;
  col = mix(col, land, landW);
  rough = mix(rough, 0.88, landW);
  col = mix(col, sand, foundW);
  rough = mix(rough, 0.5, foundW);

  // Seams between the 12 sectors of the foundation.
  float ds = abs(fract(a * 12.0 + 0.5) - 0.5) / 12.0 * TAU * rho;
  col = mix(col, col * 0.72, (1.0 - smoothstep(0.006, 0.014, ds)) * foundW);

  // Lakes and rivers on the land.
  float water = 0.0;
  for (int i = 0; i < 6; i++) {
    vec3 L = uLakes[i];
    float d = length(vec2(wrapPi(th - L.x) * rho, (ph - L.y) * TUBE)) - L.z + (n2 - 0.5) * 0.05;
    water = max(water, 1.0 - smoothstep(-0.008, 0.008, d));
    col = mix(col, vec3(0.92, 0.9, 0.72), (1.0 - smoothstep(0.0, 0.035, d)) * (1.0 - water) * landW * 0.6);
  }
  float rv = abs(vnoise(vObj * 1.6 + 3.0) - 0.5);
  water = max(water, (1.0 - smoothstep(0.009, 0.017, rv)) * smoothstep(0.5, 0.7, ph) * (1.0 - smoothstep(1.9, 2.05, ph)));
  water *= landW;
  vec3 waterCol = mix(vec3(0.25, 0.6, 0.86), vec3(0.12, 0.3, 0.55), uNight) * (0.92 + 0.08 * sin(uTime * 1.1 + n2 * 9.0));
  col = mix(col, waterCol, water);
  rough = mix(rough, 0.08, water);

  // Shortfall: the foundation is eaten away from the hole upwards, as far as the share of people missing out.
  float dIn = 3.14159265 - aph;
  float e = on > 0.5 ? s * 1.05 : 1.3;
  float edge = dIn + (n2 - 0.5) * 0.12 + (n1 - 0.5) * 0.05;
  float eroded = (e > 0.001) ? 1.0 - smoothstep(e - 0.015, e + 0.015, edge) : 0.0;
  vec3 holeCol = mix(vec3(0.06, 0.12, 0.2), vec3(0.008, 0.015, 0.03), uNight);
  col = mix(col, holeCol, eroded);
  rough = mix(rough, 0.95, eroded);
  float ember = (e > 0.001 && on > 0.5) ? exp(-pow((edge - e) / 0.03, 2.0)) : 0.0;
  vec3 emberCol = vec3(1.0, 0.55, 0.2);
  col = mix(col, emberCol, ember * 0.55);
  emit = emberCol * ember * (0.25 + uNight * 1.4) * uGlow;

  // Selected need: its sector glows softly.
  if (uSel.x > 0.5 && uSel.x < 1.5 && abs(uSel.y - fk) < 0.5) {
    float pulse = 0.75 + 0.25 * sin(uTime * 1.8);
    emit += vec3(0.25, 0.85, 0.62) * (0.08 + 0.3 * foundW) * pulse * uGlow;
    col = mix(col, col * 1.12, 0.5);
  }

  col = mix(col, col * vec3(0.55, 0.65, 0.92), uNight * 0.55);
  float g = dot(col, vec3(0.3, 0.59, 0.11));
  col = mix(col, vec3(g), uCalm * 0.55);
}
`;

export function makePlanetMaterial(shared: Shared): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0, envMapIntensity: 0.8 });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
${CONSTS}
${NOISE}
${RIPPLE}
varying vec3 vObj;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vObj = position;
float vph = atan(position.y, length(position.xz) - RING);
float bumpMask = 1.0 - smoothstep(0.1, 0.3, vph) * (1.0 - smoothstep(2.25, 2.5, vph));
float bump = ((vnoise(position * 3.3) - 0.5) * 0.035 + (vnoise(position * 9.0) - 0.5) * 0.01) * bumpMask;
transformed += objectNormal * (bump + rippleAt(position));`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${PLANET_HEAD}`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float pRough = 0.8;
vec3 pEmit = vec3(0.0);
planetSurface(diffuseColor.rgb, pRough, pEmit);`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = pRough;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += pEmit;');
  };
  m.customProgramCacheKey = () => 'planet-v1';
  return m;
}

/** Houses: body + roof in one geometry (attribute aPart), windows drawn from the body's UVs. */
export function makeHouseMaterial(shared: Shared): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0, flatShading: true, envMapIntensity: 0.6 });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uNight: shared.uNight, uCalm: shared.uCalm, uGlow: shared.uGlow });
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aPart;
attribute float aLit;
varying float vPart;
varying float vLit;
varying vec2 vWin;`,
      )
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvPart = aPart;\nvLit = aLit;\nvWin = uv;`);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uNight;
uniform float uCalm;
uniform float uGlow;
varying float vPart;
varying float vLit;
varying vec2 vWin;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float win = 0.0;
if (vPart < 0.5) {
  float wx = fract(vWin.x * 2.0);
  win = step(0.24, wx) * step(wx, 0.76) * step(0.36, vWin.y) * step(vWin.y, 0.74);
}
if (vLit < 0.5) {
  float g0 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(g0) * 0.78, 0.8);
}
vec3 glassDay = vec3(0.16, 0.3, 0.45);
vec3 glassLit = vec3(1.0, 0.82, 0.5);
vec3 shut = vec3(0.22, 0.23, 0.25);
diffuseColor.rgb = mix(diffuseColor.rgb, vLit > 0.5 ? mix(glassDay, glassLit, uNight) : shut, win);
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.6, 0.68, 0.9), uNight * 0.5);
float hg = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(hg), uCalm * 0.55);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
totalEmissiveRadiance += win * step(0.5, vLit) * vec3(1.0, 0.7, 0.32) * (uNight * 1.6 + 0.04) * uGlow * (1.0 - uCalm * 0.6);`,
      );
  };
  m.customProgramCacheKey = () => 'house-v1';
  return withRipple(m, shared, 'house');
}

export function makeShellMaterial(shared: Shared): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    vertexShader: /* glsl */ `
${CONSTS}
${NOISE}
uniform float uOver[9];
uniform float uTime;
varying vec3 vObj;
varying vec3 vN;
varying vec3 vW;
void main() {
  vec3 p = position;
  float th = atan(p.z, p.x);
  float a = fract((th - THETA0) / TAU);
  float I = uOver[int(floor(a * 9.0))];
  float dc = abs(fract(a * 9.0) - 0.5) * 2.0;
  float bulge = I * 0.17 * (0.55 + 0.45 * vnoise(p * 2.5 + uTime * 0.03)) * (1.0 - smoothstep(0.55, 1.0, dc));
  vec3 tp = p + normal * bulge;
  vObj = p;
  vec4 w = modelMatrix * vec4(tp, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: /* glsl */ `
${CONSTS}
${NOISE}
${VORONOI}
uniform float uTime;
uniform float uNight;
uniform float uCalm;
uniform float uGlow;
uniform float uOver[9];
uniform float uCeilOn[9];
uniform vec2 uSel;
varying vec3 vObj;
varying vec3 vN;
varying vec3 vW;
void main() {
  float th = atan(vObj.z, vObj.x);
  vec2 q = vec2(length(vObj.xz) - RING, vObj.y);
  float ph = atan(q.y, q.x);
  if (ph > 2.45 || ph < -0.6) discard;
  float a = fract((th - THETA0) / TAU);
  float fj = floor(a * 9.0);
  int j = int(fj);
  if (uCeilOn[j] < 0.5) discard;
  float I = uOver[j];
  vec3 V = normalize(cameraPosition - vW);
  vec3 N = normalize(vN);
  float fres = pow(1.0 - abs(dot(N, V)), 2.2);
  vec3 glass = mix(vec3(0.72, 0.9, 1.0), vec3(0.32, 0.55, 1.0), uNight);
  float alpha = 0.03 + fres * 0.4;
  vec3 col = glass;

  // Cracks: each boundary's pane is struck at one point (two when overshoot is large);
  // a web of radial and ring cracks spreads from it as far as the overshoot reaches.
  float circ = TAU * (RING + SHELL_R * cos(ph));
  float crack = 0.0;
  float reachAll = 0.0;
  for (int m = 0; m < 2; m++) {
    float fm = float(m);
    float strength = m == 0 ? I : clamp((I - 0.45) / 0.55, 0.0, 1.0);
    if (strength <= 0.001) continue;
    vec2 imp = vec2((fj + 0.5 + (hash12(vec2(fj, 3.0 + fm)) - 0.5) * 0.5) / 9.0, (m == 0 ? 0.85 : 0.1) + (hash12(vec2(fj, 7.0 + fm)) - 0.5) * 0.4);
    vec2 lp = vec2((a - imp.x) * circ, (ph - imp.y) * SHELL_R);
    float r = length(lp);
    float ang = atan(lp.y, lp.x) + (vnoise(vec3(lp * 1.7, fj)) - 0.5) * 0.5;
    float R = 0.25 + 2.1 * strength;
    float reach = 1.0 - smoothstep(R * 0.55, R, r);
    float e = voronoiEdge(vec2(ang / TAU * 9.0, log(r + 0.04) * 2.4 + fm * 3.1), 9.0);
    float w = 0.05 * (0.35 + 0.65 * reach);
    crack = max(crack, (1.0 - smoothstep(w * 0.45, w, e)) * reach);
    reachAll = max(reachAll, reach * strength);
  }
  vec3 hot = vec3(1.0, 0.25, 0.42);
  float pulse = 0.85 + 0.15 * sin(uTime * 1.2 + a * 25.0);
  col = mix(col, hot, crack);
  alpha = max(alpha, crack * 0.85);
  // Stressed glass turns milky and warm around the cracks.
  alpha += reachAll * 0.08 * (0.6 + 0.4 * vnoise(vObj * 3.0 + uTime * 0.05));
  col = mix(col, vec3(0.95, 0.72, 0.76) * mix(1.0, 0.35, uNight), reachAll * 0.35 * (1.0 - crack));

  // Seams between the 9 boundaries.
  float d = abs(fract(a * 9.0 + 0.5) - 0.5) / 9.0 * TAU * (RING + SHELL_R * cos(ph));
  float seam = 1.0 - smoothstep(0.008, 0.02, d);
  alpha = max(alpha, seam * 0.2);
  col = mix(col, glass * 1.15, seam * 0.5);

  if (uSel.x > 1.5 && abs(uSel.y - fj) < 0.5) {
    col = mix(col, vec3(0.55, 1.0, 0.82), 0.4);
    alpha = max(alpha, 0.16 + fres * 0.45);
  }
  alpha *= smoothstep(-0.6, -0.35, ph) * (1.0 - smoothstep(2.25, 2.45, ph));
  col = mix(col, vec3(dot(col, vec3(0.3, 0.59, 0.11))), uCalm * 0.6);
  vec3 outc = col + hot * crack * pulse * (0.3 + uNight * 0.4) * uGlow * (1.0 - uCalm * 0.7);
  gl_FragColor = vec4(outc, clamp(alpha, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
}

/** The well under the hole: deeper is darker; a faint warm light at the bottom at night. */
export function makeHoleMaterial(shared: Shared): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: shared,
    side: THREE.BackSide,
    vertexShader: /* glsl */ `
varying vec3 vObj;
void main() { vObj = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
${NOISE}
uniform float uTime;
uniform float uNight;
varying vec3 vObj;
void main() {
  float depth = clamp(-vObj.y / 0.95, 0.0, 1.0);
  vec3 top = mix(vec3(0.1, 0.18, 0.28), vec3(0.03, 0.05, 0.1), uNight);
  vec3 bottom = mix(vec3(0.02, 0.05, 0.1), vec3(0.0, 0.0, 0.01), uNight);
  float swirl = vnoise(vec3(atan(vObj.z, vObj.x) * 2.0 + uTime * 0.05, vObj.y * 4.0, 0.0));
  vec3 col = mix(top, bottom, depth) * (0.85 + 0.3 * swirl);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
}

export function makeHoleFloorMaterial(shared: Shared): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: shared,
    vertexShader: /* glsl */ `
varying vec2 vP;
void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
uniform float uNight;
uniform float uTime;
varying vec2 vP;
void main() {
  float r = length(vP);
  vec3 base = mix(vec3(0.02, 0.05, 0.1), vec3(0.0, 0.0, 0.01), uNight);
  vec3 glow = vec3(1.0, 0.55, 0.25) * uNight * 0.12 * (1.0 - smoothstep(0.0, 0.8, r)) * (0.85 + 0.15 * sin(uTime * 0.7));
  gl_FragColor = vec4(base + glow, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
}

/** Dim lights drifting in the hole: their number follows the median share of people in shortfall. */
export function makeMotesMaterial(shared: Shared, count: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uFrac: { value: 0.35 }, uCount: { value: count }, uPixel: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
attribute float aSeed;
attribute float aIndex;
uniform float uTime;
uniform float uFrac;
uniform float uCount;
uniform float uPixel;
varying float vA;
void main() {
  vec3 p = position;
  float ang = uTime * (0.05 + aSeed * 0.08);
  float c = cos(ang), s = sin(ang);
  p.xz = mat2(c, -s, s, c) * p.xz;
  p.y += sin(uTime * 0.4 + aSeed * 30.0) * 0.03;
  vA = step(aIndex, uFrac * uCount) * (0.35 + 0.65 * aSeed);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = (14.0 + aSeed * 10.0) * uPixel / -mv.z;
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: /* glsl */ `
uniform float uNight;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.1, d) * vA;
  if (a < 0.01) discard;
  vec3 col = mix(vec3(0.95, 0.62, 0.32), vec3(1.0, 0.7, 0.4), uNight);
  gl_FragColor = vec4(col * a * (0.35 + uNight * 0.65), a);
}`,
  });
}

/** Particles that gather into shapes. Both ends of a move are world positions; the dust end can spin. */
export function makeParticleMaterial(shared: Shared): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: shared.uTime,
      uNight: shared.uNight,
      uGlow: shared.uGlow,
      uMorph: { value: 1 },
      uFromSpin: { value: 0 },
      uToSpin: { value: 0 },
      uPixel: { value: 1 },
      uSize: { value: 22 },
      uOpacity: { value: 1 },
      /** 1 while the particles rest as dust, 0 while they hold a shape. */
      uSettled: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
attribute vec3 aTo;
attribute float aSeed;
uniform float uMorph;
uniform float uFromSpin;
uniform float uToSpin;
uniform float uPixel;
uniform float uSize;
uniform float uTime;
uniform float uSettled;
varying float vSeed;
varying float vMove;
varying float vEdge;
vec3 spinY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }
float ease(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }
void main() {
  float sp = 0.6 + aSeed * 0.8;
  vec3 from = spinY(position, uFromSpin * sp);
  vec3 to = spinY(aTo, uToSpin * sp);
  float t = clamp((uMorph - aSeed * 0.3) / 0.7, 0.0, 1.0);
  float e = ease(t);
  vec3 p = mix(from, to, e);
  // Lift in an arc while travelling.
  p.y += sin(e * 3.14159) * 0.35 * (0.5 + aSeed);
  p += 0.015 * vec3(sin(uTime * 0.9 + aSeed * 40.0), cos(uTime * 0.7 + aSeed * 23.0), sin(uTime * 0.5 + aSeed * 17.0));
  vSeed = aSeed;
  vMove = sin(e * 3.14159);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  // Finer points while holding a figure, so its outline stays crisp.
  gl_PointSize = uSize * (0.55 + aSeed * 0.9) * uPixel / -mv.z * mix(0.62, 1.0, uSettled);
  gl_Position = projectionMatrix * mv;
  // The dust ring is wider than the frame. It thins out towards the canvas edge along a rounded
  // outline, so the edge never shows as a square of cut-off dots. Figures keep every point.
  vec2 q = gl_Position.xy / gl_Position.w;
  q *= q;
  vEdge = mix(1.0, 1.0 - smoothstep(0.68, 0.96, sqrt(sqrt(dot(q, q)))), uSettled);
}`,
    fragmentShader: /* glsl */ `
uniform float uNight;
uniform float uGlow;
uniform float uOpacity;
uniform float uSettled;
varying float vSeed;
varying float vMove;
varying float vEdge;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.18, d) * uOpacity * vEdge * mix(1.0, mix(0.18, 0.4, uNight), uSettled);
  if (a < 0.01) discard;
  vec3 day = mix(vec3(0.09, 0.48, 0.38), vec3(0.95, 0.58, 0.25), step(0.82, vSeed));
  vec3 night = mix(vec3(1.0, 0.85, 0.55), vec3(0.55, 0.95, 0.8), step(0.7, vSeed));
  // A gathered figure turns light and warm so it reads against the green world.
  vec3 figure = mix(vec3(1.0, 0.95, 0.84), vec3(1.0, 0.74, 0.36), step(0.72, vSeed));
  day = mix(figure, day, uSettled);
  vec3 col = mix(day, night * (1.0 + uGlow * 0.6), uNight) * (1.0 + vMove * 0.25);
  gl_FragColor = vec4(col, a * mix(0.85, 0.9, uNight));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
}

export function makeStarsMaterial(shared: Shared): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: shared.uTime, uNight: shared.uNight, uPixel: { value: 1 } },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
attribute float aSeed;
uniform float uTime;
uniform float uPixel;
varying float vA;
void main() {
  vA = 0.55 + 0.45 * sin(uTime * (0.2 + aSeed * 0.3) + aSeed * 60.0);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = (1.0 + aSeed * 1.8) * uPixel;
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: /* glsl */ `
uniform float uNight;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vA * uNight;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vec3(0.82, 0.88, 1.0), a);
}`,
  });
}

/** A soft round shadow under the world (used when real shadows are off). */
export function makeBlobShadowMaterial(shared: Shared): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uNight: shared.uNight },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
varying vec2 vP;
void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
uniform float uNight;
varying vec2 vP;
void main() {
  float r = length(vP);
  float ring = exp(-pow((r - 2.2) / 1.25, 2.0));
  float a = ring * 0.16 * (1.0 - uNight * 0.6) * (1.0 - smoothstep(3.6, 4.8, r));
  gl_FragColor = vec4(0.06, 0.15, 0.25, a);
}`,
  });
}
