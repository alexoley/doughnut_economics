import { memo, useId, useMemo } from 'react';
import { CEILING_ORDER, NEED_ORDER } from '../data/doughnut';
import { overshootIntensity } from '../content/facts';
import { useWorld, type Selection, type ViewId } from '../store/world';
import { FOUNDATION_PHI, LAKES, LAND_PHI, RING, SHELL, TAU, TUBE, THETA0, darkFlags, makeProps, rng, sectorCenter } from './layout';

/**
 * Levels 0 and 1: the same world seen from above, flat with soft gradients.
 * It is what crawlers and no-JS readers get (prerendered), and what slow or
 * WebGL-less devices keep. Decorative: the meaning is always in the page text.
 */

const rho = (phi: number) => RING + TUBE * Math.cos(phi);
const R_HOLE = rho(Math.PI);
const R_FOUND = rho(FOUNDATION_PHI);
const R_LAND = rho(LAND_PHI[0]);
const R_GLAZE = RING + TUBE;
const R_SHELL = RING + SHELL;

const PROPS_2D = makeProps({ houses: 170, trees: 190, mills: 10 }, 11);

function polar(r: number, a: number): [number, number] {
  return [r * Math.cos(a), r * Math.sin(a)];
}

const f = (n: number) => Math.round(n * 1000) / 1000;

function wedge(r0: number, r1: number, a0: number, a1: number): string {
  const [x0, y0] = polar(r1, a0);
  const [x1, y1] = polar(r1, a1);
  const [x2, y2] = polar(r0, a1);
  const [x3, y3] = polar(r0, a0);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${f(x0)} ${f(y0)}A${f(r1)} ${f(r1)} 0 ${large} 1 ${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}A${f(r0)} ${f(r0)} 0 ${large} 0 ${f(x3)} ${f(y3)}Z`;
}

function sectorAngles(k: number, n: number, pad = 0): [number, number] {
  return [THETA0 + (k / n) * TAU + pad, THETA0 + ((k + 1) / n) * TAU - pad];
}

/** Zig-zag cracks across one ceiling sector; more and longer as overshoot grows. */
function cracks(j: number, intensity: number): string[] {
  if (intensity <= 0) return [];
  const rand = rng(100 + j);
  const [a0, a1] = sectorAngles(j, 9, 0.04);
  const n = Math.max(1, Math.round(1 + intensity * 4));
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    let a = a0 + rand() * (a1 - a0);
    let r = R_GLAZE + 0.05;
    const steps = 3 + Math.round(intensity * 3);
    let d = '';
    for (let s = 0; s <= steps; s++) {
      const [x, y] = polar(r, a);
      d += `${s ? 'L' : 'M'}${f(x)} ${f(y)}`;
      r += (R_SHELL - R_GLAZE + 0.35 * intensity) / steps;
      a += (rand() - 0.5) * 0.09;
    }
    out.push(d);
  }
  return out;
}

/** How the flat world leans for each view (a CSS stand-in for the 3D camera). */
const VIEW_2D: Record<ViewId, { tilt: number; scale: number; y: number }> = {
  orbit: { tilt: 48, scale: 1, y: 0 },
  hole: { tilt: 18, scale: 1.55, y: 0 },
  shell: { tilt: 58, scale: 1.05, y: -2 },
  dough: { tilt: 52, scale: 1.7, y: 12 },
  what: { tilt: 0, scale: 1, y: 0 },
  why: { tilt: 30, scale: 1.2, y: 0 },
  forYou: { tilt: 50, scale: 1.5, y: 10 },
  sandbox: { tilt: 40, scale: 1, y: 0 },
  count: { tilt: 52, scale: 1.6, y: 8 },
  proof: { tilt: 45, scale: 1, y: 0 },
  skeptic: { tilt: 62, scale: 0.95, y: 0 },
  act: { tilt: 56, scale: 1.05, y: 0 },
  about: { tilt: 40, scale: 0.85, y: 0 },
};

interface Props {
  view: ViewId;
  /** Stops ambient animation (pause button, reduced motion). */
  still?: boolean;
  onPick?: (s: Selection) => void;
}

const VIEWBOX = '-4.4 -4.4 8.8 8.8';

// Parts of the picture that never change: shared by every world on the page.
const GROUND = (
  <>
    {/* Soft ground shadow (light theme) and a few stars (dark theme). */}
    <circle r={R_SHELL + 0.25} className="w2d-ground" />
    <g className="w2d-stars">
      {[
        [-4, -3.6],
        [3.7, -3.9],
        [4.1, 2.6],
        [-3.8, 3.3],
        [-4.2, 0.4],
        [2.4, 4.1],
        [0.6, -4.2],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="0.035" />
      ))}
    </g>
  </>
);

/** A train on the ring line. */
const TRAIN = (
  <g className="w2d-train">
    {[0, 0.07, 0.14].map((da) => {
      const [x, y] = polar(RING, -0.6 + da);
      return (
        <rect
          key={da}
          x={f(x - 0.05)}
          y={f(y - 0.025)}
          width="0.1"
          height="0.05"
          rx="0.015"
          transform={`rotate(${f(((-0.6 + da) * 180) / Math.PI + 90)} ${f(x)} ${f(y)})`}
          className="w2d-car"
        />
      );
    })}
  </g>
);

/** Clouds drift over the land. */
const CLOUDS = [
  [-1.9, -2.2, 1],
  [2.3, -1.1, 0.8],
  [0.4, 2.6, 1.15],
  [-2.6, 1.2, 0.7],
].map(([x, y, sc], i) => (
  <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
    <g className={`w2d-cloud w2d-cloud-${i}`}>
      <ellipse cx="0" cy="0" rx="0.42" ry="0.17" />
      <ellipse cx="-0.18" cy="-0.1" rx="0.2" ry="0.15" />
      <ellipse cx="0.14" cy="-0.12" rx="0.24" ry="0.17" />
    </g>
  </g>
));

// Houses and trees drawn far-to-near so nearer ones overlap (top of the picture is "far" when tilted).
const PROPS_SORTED = PROPS_2D.map((p, i) => ({ p, i, xy: polar(rho(p.phi), p.theta) })).sort((a, b) => a.xy[1] - b.xy[1]);

/** Windmill blades: they turn, so they live on the light top layer (see World2DImpl). */
const BLADES = PROPS_SORTED.filter(({ p }) => p.kind !== 'tree' && p.kind !== 'house').map(({ i, xy: [x, y] }) => (
  <g key={i} transform={`translate(${f(x)} ${f(y)})`}>
    <g className="w2d-blades">
      <path d="M0 -0.15V0.15M-0.15 0H0.15" className="w2d-blade" />
    </g>
  </g>
));

function World2DImpl({ view, still, onPick }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const condition = useWorld((s) => s.condition);
  const built = useWorld((s) => s.built);
  // Only the chosen id of each kind: choosing a need leaves the ceiling as it was.
  const selNeed = useWorld((s) => (s.selection?.kind === 'need' ? s.selection.id : null));
  const selCeil = useWorld((s) => (s.selection?.kind === 'ceiling' ? s.selection.id : null));

  const shortfall = useMemo(() => NEED_ORDER.map((id) => condition.shortfall[id]), [condition]);
  const intensity = useMemo(() => CEILING_ORDER.map((id) => overshootIntensity(condition.overshoot[id])), [condition]);
  const dark = useMemo(() => darkFlags(PROPS_2D, shortfall), [shortfall]);

  const v = VIEW_2D[view];

  // The picture is cut into parts that change for different reasons. Choosing a dimension
  // re-renders a few paths, not the ~370 houses, trees and mills of every world on the page.
  const defs = useMemo(() => {
    const id = (x: string) => `w${uid}${x}`;
    return (
      <defs>
        <radialGradient id={id('hole')}>
          <stop offset="0%" className="w2d-s-hole-0" />
          <stop offset="100%" className="w2d-s-hole-1" />
        </radialGradient>
        <radialGradient id={id('land')} cx="0" cy="0" r={R_LAND} gradientUnits="userSpaceOnUse">
          <stop offset={f(R_FOUND / R_LAND)} className="w2d-s-land-0" />
          <stop offset="0.75" className="w2d-s-land-1" />
          <stop offset="1" className="w2d-s-land-2" />
        </radialGradient>
        <radialGradient id={id('shell')} cx="0" cy="0" r={R_SHELL + 0.4} gradientUnits="userSpaceOnUse">
          <stop offset={f(R_GLAZE / (R_SHELL + 0.4))} className="w2d-s-shell-0" />
          <stop offset={f(R_SHELL / (R_SHELL + 0.4))} className="w2d-s-shell-1" />
          <stop offset="1" className="w2d-s-shell-2" />
        </radialGradient>
        <symbol id={id('h')} viewBox="-1 -1 2 2" overflow="visible">
          <rect x="-0.8" y="-0.7" width="1.6" height="1.4" rx="0.15" className="w2d-house" />
          <path d="M-0.8 0H0.8" className="w2d-ridge" />
          <rect x="-0.22" y="-0.22" width="0.44" height="0.44" rx="0.1" className="w2d-window" />
        </symbol>
        <symbol id={id('hd')} viewBox="-1 -1 2 2" overflow="visible">
          <rect x="-0.8" y="-0.7" width="1.6" height="1.4" rx="0.15" className="w2d-house-dark" />
          <path d="M-0.8 0H0.8" className="w2d-ridge" />
        </symbol>
        <symbol id={id('t')} viewBox="-1 -1 2 2" overflow="visible">
          <circle cx="0.25" cy="0.3" r="0.85" className="w2d-shadow" />
          <circle r="0.85" className="w2d-tree" />
          <circle cx="-0.25" cy="-0.28" r="0.38" className="w2d-tree-hi" />
        </symbol>
      </defs>
    );
  }, [uid]);

  // Ceiling: glass ring, cracks and overshoot wedges.
  const ceilings = useMemo(
    () =>
      CEILING_ORDER.map((cid, j) => {
        const [a0, a1] = sectorAngles(j, 9, 0.006);
        const on = !built || built.ceilings.includes(cid);
        const I = intensity[j];
        return (
          <g key={cid} className={on ? undefined : 'w2d-missing'}>
            <path d={wedge(R_GLAZE, R_SHELL, a0, a1)} fill={`url(#w${uid}shell)`} />
            {on && I > 0 && <path d={wedge(R_SHELL, R_SHELL + 0.08 + 0.62 * I, a0 + 0.05, a1 - 0.05)} className="w2d-over" />}
            {on &&
              cracks(j, I).map((d) => (
                <path key={d} d={d} className="w2d-crack" />
              ))}
          </g>
        );
      }),
    [built, intensity, uid],
  );

  // Dough: land ring, lakes, rail.
  const dough = useMemo(
    () => (
      <>
        <path d={wedge(R_FOUND, R_LAND, -Math.PI, Math.PI - 1e-4)} fill={`url(#w${uid}land)`} />
        <circle r={R_LAND + 0.025} className="w2d-glaze" />
        {LAKES.map((l) => {
          const [x, y] = polar(rho(l.phi), l.theta);
          return (
            <ellipse
              key={l.theta}
              cx={f(x)}
              cy={f(y)}
              rx={f(l.radius * Math.max(0.35, Math.sin(l.phi)))}
              ry={f(l.radius)}
              transform={`rotate(${f((l.theta * 180) / Math.PI)} ${f(x)} ${f(y)})`}
              className="w2d-water"
            />
          );
        })}
        <circle r={RING} className="w2d-rail" />
      </>
    ),
    [uid],
  );

  // Social foundation: sand band, eroded towards the hole where needs are unmet.
  const needs = useMemo(
    () =>
      NEED_ORDER.map((nid, k) => {
        const [a0, a1] = sectorAngles(k, 12, 0.004);
        const s = !built || built.needs.includes(nid) ? shortfall[k] : 1;
        const rEdge = R_HOLE + (R_FOUND - R_HOLE) * Math.min(1, s);
        return (
          <g key={nid}>
            <path d={wedge(R_HOLE, R_FOUND, a0, a1)} className="w2d-sand" />
            {s > 0 && <path d={wedge(R_HOLE - 0.02, rEdge, a0, a1)} className="w2d-erosion" />}
            {s > 0 && s < 1 && <path d={wedge(rEdge - 0.015, rEdge + 0.015, a0, a1)} className="w2d-ember" />}
          </g>
        );
      }),
    [built, shortfall],
  );

  // The hole.
  const hole = useMemo(
    () => (
      <>
        <circle r={R_HOLE} fill={`url(#w${uid}hole)`} />
        <circle r={R_HOLE * 0.55} className="w2d-hole-glow" />
      </>
    ),
    [uid],
  );

  // Houses, trees, windmills.
  const props = useMemo(
    () =>
      PROPS_SORTED.map(({ p, i, xy: [x, y] }) => {
        const s = 0.06 * p.scale;
        if (p.kind === 'tree') {
          return <use key={i} href={`#w${uid}t`} x={f(x - s)} y={f(y - s)} width={f(s * 2)} height={f(s * 2)} />;
        }
        if (p.kind === 'house') {
          const hs = s * 1.15;
          return (
            <use
              key={i}
              href={`#w${uid}${dark[i] ? 'hd' : 'h'}`}
              x={f(x - hs)}
              y={f(y - hs)}
              width={f(hs * 2)}
              height={f(hs * 2)}
              transform={`rotate(${f((p.yaw * 180) / Math.PI)} ${f(x)} ${f(y)})`}
            />
          );
        }
        return <circle key={i} cx={f(x)} cy={f(y)} r="0.035" className="w2d-mill" />;
      }),
    [dark, uid],
  );

  // The chosen dimension: an outline on the top layer, so choosing never touches the heavy layer.
  const outline = useMemo(() => {
    if (selNeed) {
      const [a0, a1] = sectorAngles(NEED_ORDER.indexOf(selNeed), 12, 0.004);
      return <path d={wedge(R_HOLE, R_FOUND, a0, a1)} className="w2d-sel" />;
    }
    if (selCeil) {
      const [a0, a1] = sectorAngles(CEILING_ORDER.indexOf(selCeil), 9, 0.006);
      return <path d={wedge(R_GLAZE, R_SHELL, a0, a1)} className="w2d-sel" />;
    }
    return null;
  }, [selNeed, selCeil]);

  // Hit areas: the same actions as the buttons on the page (pointer only; the page has the keyboard path).
  const hits = useMemo(
    () =>
      onPick && (
        <g className="w2d-hit">
          {NEED_ORDER.map((nid, k) => {
            const [a0, a1] = sectorAngles(k, 12);
            return <path key={nid} d={wedge(R_HOLE * 0.6, R_LAND, a0, a1)} onClick={() => onPick({ kind: 'need', id: nid })} />;
          })}
          {CEILING_ORDER.map((cid, j) => {
            const [a0, a1] = sectorAngles(j, 9);
            return <path key={cid} d={wedge(R_LAND, R_SHELL + 0.7, a0, a1)} onClick={() => onPick({ kind: 'ceiling', id: cid })} />;
          })}
        </g>
      ),
    [onPick],
  );

  return (
    <div className="w2d absolute inset-0 overflow-hidden" data-still={still ? '' : undefined}>
      <div
        className="w2d-cam absolute inset-0"
        style={{
          transform: `translateY(${v.y}%) perspective(1100px) rotateX(${v.tilt}deg) scale(calc(${v.scale} * var(--w2d-zoom, 1)))`,
        }}
      >
        {/* Two layers in the same coordinates. The heavy one (~1,100 elements) changes only with the
            data; what moves or follows a choice is on the light one above, so an animation step or a
            choice repaints a few dozen elements instead of the whole picture. */}
        <svg viewBox={VIEWBOX} className="absolute inset-0 h-full w-full overflow-visible" preserveAspectRatio="xMidYMid meet" focusable="false">
          {defs}
          {GROUND}
          {ceilings}
          {dough}
          {needs}
          {hole}
          {props}
          {hits}
        </svg>
        <svg viewBox={VIEWBOX} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" preserveAspectRatio="xMidYMid meet" focusable="false">
          {outline}
          {BLADES}
          {TRAIN}
          {CLOUDS}
        </svg>
      </div>
    </div>
  );
}

export const World2D = memo(World2DImpl);

/** Angle (radians) of a sector's middle, for pointing at it from page controls. */
export { sectorCenter };
