import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

/**
 * Level 3 only: bloom, depth of field, grain and vignette in a handful of
 * small passes. Written for this scene (a transparent canvas over the page),
 * so colours stay premultiplied until the last pass.
 */

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const BRIGHT = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, uThreshold: { value: 1.15 } },
  vertexShader: VERT,
  fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse;
uniform float uThreshold;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(tDiffuse, vUv);
  float l = max(c.r, max(c.g, c.b));
  float k = smoothstep(uThreshold, uThreshold + 1.2, l);
  gl_FragColor = vec4(c.rgb * k, 1.0);
}`,
  depthTest: false,
  depthWrite: false,
});

const BLUR = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, uDir: { value: new THREE.Vector2() } },
  vertexShader: VERT,
  fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse;
uniform vec2 uDir;
varying vec2 vUv;
void main() {
  vec4 s = texture2D(tDiffuse, vUv) * 0.227027;
  s += texture2D(tDiffuse, vUv + uDir * 1.3846) * 0.316216;
  s += texture2D(tDiffuse, vUv - uDir * 1.3846) * 0.316216;
  s += texture2D(tDiffuse, vUv + uDir * 3.2308) * 0.070270;
  s += texture2D(tDiffuse, vUv - uDir * 3.2308) * 0.070270;
  gl_FragColor = s;
}`,
  depthTest: false,
  depthWrite: false,
});

const COPY = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null } },
  vertexShader: VERT,
  fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse;
varying vec2 vUv;
void main() { gl_FragColor = texture2D(tDiffuse, vUv); }`,
  depthTest: false,
  depthWrite: false,
});

const COMPOSITE = new THREE.ShaderMaterial({
  uniforms: {
    tScene: { value: null },
    tBloom: { value: null },
    tBlur: { value: null },
    tDepth: { value: null },
    uBloom: { value: 0.9 },
    uDof: { value: 0.5 },
    uFocus: { value: 10 },
    uNear: { value: 0.1 },
    uFar: { value: 100 },
    uTime: { value: 0 },
    uGrain: { value: 0.035 },
    uVignette: { value: 0.22 },
  },
  vertexShader: VERT,
  fragmentShader: /* glsl */ `
uniform sampler2D tScene;
uniform sampler2D tBloom;
uniform sampler2D tBlur;
uniform sampler2D tDepth;
uniform float uBloom;
uniform float uDof;
uniform float uFocus;
uniform float uNear;
uniform float uFar;
uniform float uTime;
uniform float uGrain;
uniform float uVignette;
varying vec2 vUv;
float linearDepth(float d) {
  float z = d * 2.0 - 1.0;
  return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear));
}
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec3 finish(vec3 c) {
  #ifdef TONE_MAPPING
  c = toneMapping(c);
  #endif
  return linearToOutputTexel(vec4(c, 1.0)).rgb;
}
void main() {
  vec4 s = texture2D(tScene, vUv);
  vec4 b = texture2D(tBlur, vUv);
  float d = texture2D(tDepth, vUv).x;
  float lz = linearDepth(d);
  float coc = d < 1.0 ? clamp(abs(lz - uFocus) / (uFocus * 0.55) - 0.12, 0.0, 1.0) * uDof : 0.0;
  s = mix(s, b, coc);
  vec3 col = s.a > 0.0005 ? s.rgb / s.a : vec3(0.0);
  vec3 outc = finish(col) * s.a;
  float a = s.a;
  vec3 bloom = texture2D(tBloom, vUv).rgb * uBloom;
  vec3 glow = finish(bloom);
  outc += glow;
  a = clamp(max(a, dot(glow, vec3(0.3, 0.59, 0.11)) * 1.2), 0.0, 1.0);
  vec2 v = vUv - 0.5;
  outc *= mix(1.0, 1.0 - uVignette * smoothstep(0.25, 0.75, length(v) * 1.2), a);
  outc += (hash(vUv * 1024.0 + fract(uTime) * 61.0) - 0.5) * uGrain * a;
  gl_FragColor = vec4(max(outc, 0.0), a);
}`,
  depthTest: false,
  depthWrite: false,
  blending: THREE.NoBlending,
});

export interface PostParams {
  time: number;
  focus: number;
  dof: number;
  bloom: number;
  grain: number;
}

export class Post {
  private scene: THREE.WebGLRenderTarget;
  private half: THREE.WebGLRenderTarget;
  private halfB: THREE.WebGLRenderTarget;
  private q1: THREE.WebGLRenderTarget;
  private q2: THREE.WebGLRenderTarget;
  private quad = new FullScreenQuad();
  private w = 0;
  private h = 0;

  constructor() {
    const opts = { type: THREE.HalfFloatType, depthBuffer: false } as const;
    this.scene = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    this.scene.depthTexture = new THREE.DepthTexture(1, 1);
    this.half = new THREE.WebGLRenderTarget(1, 1, opts);
    this.halfB = new THREE.WebGLRenderTarget(1, 1, opts);
    this.q1 = new THREE.WebGLRenderTarget(1, 1, opts);
    this.q2 = new THREE.WebGLRenderTarget(1, 1, opts);
  }

  setSize(w: number, h: number): void {
    if (w === this.w && h === this.h) return;
    this.w = w;
    this.h = h;
    this.scene.setSize(w, h);
    const hw = Math.max(1, w >> 1);
    const hh = Math.max(1, h >> 1);
    this.half.setSize(hw, hh);
    this.halfB.setSize(hw, hh);
    this.q1.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
    this.q2.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
  }

  private pass(gl: THREE.WebGLRenderer, mat: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null): void {
    this.quad.material = mat;
    gl.setRenderTarget(target);
    this.quad.render(gl);
  }

  private blur(gl: THREE.WebGLRenderer, src: THREE.WebGLRenderTarget, tmp: THREE.WebGLRenderTarget, scale: number): void {
    BLUR.uniforms.tDiffuse.value = src.texture;
    BLUR.uniforms.uDir.value.set(scale / src.width, 0);
    this.pass(gl, BLUR, tmp);
    BLUR.uniforms.tDiffuse.value = tmp.texture;
    BLUR.uniforms.uDir.value.set(0, scale / src.height);
    this.pass(gl, BLUR, src);
  }

  render(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, p: PostParams): void {
    const size = gl.getDrawingBufferSize(new THREE.Vector2());
    this.setSize(size.x, size.y);
    const prevClear = gl.getClearAlpha();
    gl.setClearAlpha(0);
    gl.setRenderTarget(this.scene);
    gl.clear();
    gl.render(scene, camera);

    // Blurred copy of the scene for depth of field (half size).
    COPY.uniforms.tDiffuse.value = this.scene.texture;
    this.pass(gl, COPY, this.half);
    this.blur(gl, this.half, this.halfB, 1);
    this.blur(gl, this.half, this.halfB, 2);

    // Bloom from bright parts (quarter size, two widths).
    BRIGHT.uniforms.tDiffuse.value = this.scene.texture;
    this.pass(gl, BRIGHT, this.q1);
    this.blur(gl, this.q1, this.q2, 1);
    this.blur(gl, this.q1, this.q2, 2.5);

    const u = COMPOSITE.uniforms;
    u.tScene.value = this.scene.texture;
    u.tBlur.value = this.half.texture;
    u.tBloom.value = this.q1.texture;
    u.tDepth.value = this.scene.depthTexture;
    u.uBloom.value = p.bloom;
    u.uDof.value = p.dof;
    u.uFocus.value = p.focus;
    u.uNear.value = camera.near;
    u.uFar.value = camera.far;
    u.uTime.value = p.time;
    u.uGrain.value = p.grain;
    this.pass(gl, COMPOSITE, null);
    gl.setClearAlpha(prevClear);
  }

  dispose(): void {
    [this.scene, this.half, this.halfB, this.q1, this.q2].forEach((t) => t.dispose());
    this.quad.dispose();
  }
}
