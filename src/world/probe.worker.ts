/**
 * Checks WebGL 2 away from the main thread. Creating a context can take a long
 * moment (the browser may first start its GPU process), and on the main thread
 * that moment would block the first taps on the page.
 * Answers { webgl2, software }, or { webgl2: false, unsure: true } when this
 * browser cannot make a WebGL context in a worker at all.
 */
const SOFTWARE = /swiftshader|llvmpipe|software|basic render/i;

const context = (type: 'webgl2' | 'webgl', options?: WebGLContextAttributes) =>
  new OffscreenCanvas(1, 1).getContext(type, options) as WebGL2RenderingContext | WebGLRenderingContext | null;

function release(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  gl.getExtension('WEBGL_lose_context')?.loseContext();
}

function probe() {
  if (typeof OffscreenCanvas === 'undefined') return { webgl2: false, software: false, unsure: true };
  try {
    const fast = context('webgl2', { failIfMajorPerformanceCaveat: true });
    if (fast) {
      const info = fast.getExtension('WEBGL_debug_renderer_info');
      const renderer = String(fast.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : fast.RENDERER));
      release(fast);
      return { webgl2: true, software: SOFTWARE.test(renderer), unsure: false };
    }
    // Refused only with the "major performance caveat": 3D would run on the CPU.
    const slow = context('webgl2');
    if (slow) {
      release(slow);
      return { webgl2: true, software: true, unsure: false };
    }
    // WebGL works in workers here, WebGL 2 does not.
    const one = context('webgl');
    if (one) {
      release(one);
      return { webgl2: false, software: false, unsure: false };
    }
    // No WebGL in workers at all (older Safari): ask the main thread.
    return { webgl2: false, software: false, unsure: true };
  } catch {
    return { webgl2: false, software: false, unsure: true };
  }
}

(self as unknown as { postMessage(message: unknown): void }).postMessage(probe());
