/**
 * "Save as a picture": draws the sandbox result on a canvas in the browser
 * and downloads it as PNG. Nothing leaves the device.
 */

export interface SandboxImage {
  title: string;
  /** "A game model. The numbers are illustrative…" — always on the picture. */
  label: string;
  scenario: string;
  event: string;
  state: string;
  inside: boolean;
  lines: string[];
  levers: Array<[name: string, setting: string]>;
  legendHole: string;
  legendCeiling: string;
  url: string;
  /** 12 values, 0–1, clockwise from the top. */
  shortfall: number[];
  /** 9 values, 0–1 (visual intensity), clockwise from the top. */
  overshoot: number[];
  fontFamily: string;
}

const W = 1200;
const H = 675;
const C = {
  bg: '#f3f8f5',
  ink: '#0f2740',
  ink2: '#3a5164',
  dough: '#3fae8a',
  doughDeep: '#176c52',
  sand: '#d9bf86',
  ocean: '#1d4e89',
  short: '#e39b45',
  over: '#a8325e',
  hole: '#0f2740',
  white: '#ffffff',
};

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function ring(ctx: CanvasRenderingContext2D, cx: number, cy: number, r0: number, r1: number, a0: number, a1: number, color: string) {
  ctx.beginPath();
  ctx.arc(cx, cy, r1, a0, a1);
  ctx.arc(cx, cy, r0, a1, a0, true);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** Draws the picture; returns null where canvas is unavailable. */
export function drawSandboxImage(d: SandboxImage, scale = 1): HTMLCanvasElement | null {
  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(scale, scale);
  const font = (weight: number, size: number) => `${weight} ${size}px ${d.fontFamily}`;

  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  // The doughnut: hole (shortfall) inside, ring, overshoot outside.
  const cx = 290;
  const cy = 318;
  const rIn = 112;
  const rOut = 172;
  const reach = 84;
  const TOP = -Math.PI / 2;
  const TAU = Math.PI * 2;
  ctx.beginPath();
  ctx.arc(cx, cy, rIn, 0, TAU);
  ctx.fillStyle = C.white;
  ctx.fill();
  ring(ctx, cx, cy, rIn, rOut, 0, TAU, C.dough);
  ring(ctx, cx, cy, rIn - 6, rIn, 0, TAU, C.sand);
  ring(ctx, cx, cy, rOut, rOut + 5, 0, TAU, C.ocean);
  const gap = 0.025;
  d.shortfall.forEach((v, k) => {
    if (v <= 0.001) return;
    const a0 = TOP + (k / 12) * TAU + gap;
    const a1 = TOP + ((k + 1) / 12) * TAU - gap;
    ring(ctx, cx, cy, Math.max(12, rIn - 6 - v * (rIn - 20)), rIn - 6, a0, a1, C.short);
  });
  d.overshoot.forEach((v, j) => {
    if (v <= 0.001) return;
    const a0 = TOP + (j / 9) * TAU + gap;
    const a1 = TOP + ((j + 1) / 9) * TAU - gap;
    ring(ctx, cx, cy, rOut + 5, rOut + 5 + v * reach, a0, a1, C.over);
  });

  // Legend under the doughnut.
  ctx.font = font(500, 16);
  ctx.textBaseline = 'middle';
  let ly = 596;
  for (const [color, text] of [
    [C.short, d.legendHole],
    [C.over, d.legendCeiling],
  ]) {
    ctx.fillStyle = color;
    ctx.fillRect(60, ly - 8, 16, 16);
    ctx.fillStyle = C.ink2;
    for (const l of wrap(ctx, text, 470).slice(0, 2)) {
      ctx.fillText(l, 86, ly);
      ly += 21;
    }
    ly += 6;
  }

  // Text column.
  const x = 610;
  const maxW = W - x - 50;
  let y = 64;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.ink;
  ctx.font = font(700, 32);
  for (const l of wrap(ctx, d.title, maxW)) {
    ctx.fillText(l, x, y);
    y += 40;
  }
  ctx.font = font(500, 19);
  ctx.fillStyle = C.ink2;
  ctx.fillText(`${d.scenario} · ${d.event}`, x, y);
  y += 46;

  ctx.font = font(700, 28);
  ctx.fillStyle = d.inside ? C.doughDeep : C.ink;
  ctx.fillText(d.state, x, y);
  y += 34;
  ctx.font = font(500, 19);
  ctx.fillStyle = C.ink;
  for (const line of d.lines) {
    for (const l of wrap(ctx, line, maxW)) {
      ctx.fillText(l, x, y);
      y += 26;
    }
  }
  y += 14;
  // Levers in two columns when every pair fits, else in one.
  ctx.font = font(700, 17);
  const colW = maxW / 2;
  const twoCols = d.levers.every(([name, setting]) => ctx.measureText(`${name}: ${setting}`).width < colW - 14);
  const rowH = 24;
  d.levers.forEach(([name, setting], i) => {
    const col = twoCols ? i % 2 : 0;
    const row = twoCols ? Math.floor(i / 2) : i;
    const lx = x + col * colW;
    const ly2 = y + row * rowH;
    ctx.font = font(500, 17);
    ctx.fillStyle = C.ink2;
    ctx.fillText(`${name}:`, lx, ly2);
    const w = ctx.measureText(`${name}: `).width;
    ctx.font = font(700, 17);
    ctx.fillStyle = C.ink;
    ctx.fillText(setting, lx + w, ly2);
  });
  y += (twoCols ? Math.ceil(d.levers.length / 2) : d.levers.length) * rowH + 14;

  // The label, boxed, so it cannot be cropped away by accident.
  ctx.font = font(700, 18);
  const labelLines = wrap(ctx, d.label, maxW - 28);
  const boxH = labelLines.length * 24 + 20;
  ctx.fillStyle = '#fff4d6';
  ctx.fillRect(x, y, maxW, boxH);
  ctx.strokeStyle = C.short;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, maxW - 2, boxH - 2);
  ctx.fillStyle = C.ink;
  labelLines.forEach((l, i) => ctx.fillText(l, x + 14, y + 30 + i * 24));
  y += boxH + 30;

  ctx.font = font(500, 15);
  ctx.fillStyle = C.ink2;
  for (const l of wrap(ctx, d.url, maxW).slice(0, 2)) {
    ctx.fillText(l, x, Math.min(y, H - 30));
    y += 20;
  }
  return canvas;
}

/** Saves the canvas as a PNG file; resolves false if the browser cannot. */
export function downloadCanvas(canvas: HTMLCanvasElement, fileName: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (!canvas.toBlob) return resolve(false);
    canvas.toBlob((blob) => {
      if (!blob) return resolve(false);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve(true);
    }, 'image/png');
  });
}
