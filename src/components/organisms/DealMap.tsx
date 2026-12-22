import { geoDistance, geoGraticule, geoOrthographic, geoPath } from 'd3-geo';
import type { FeatureCollection } from 'geojson';
import { Crosshair } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import land110 from 'world-atlas/land-110m.json';
import type { CityId } from '../../content/types';
import { CITIES, type City } from '../../data/cities';
import { SOURCES } from '../../data/sources';
import { useSettings } from '../../hooks/settings';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt } from '../../lib/format';
import { useWorld } from '../../store/world';
import { ExternalLink } from '../atoms/ExternalLink';
import { useExtra } from '../molecules/Extra';

const SIZE = 440;
const RADIUS = 206;
const topo = land110 as unknown as Topology<{ land: GeometryCollection }>;
const LAND = feature(topo, topo.objects.land) as unknown as FeatureCollection;
const GRATICULE = geoGraticule().step([30, 30])();
const SPHERE = { type: 'Sphere' } as const;

/** Rotation that puts a place in the middle of the globe: [λ, φ] in degrees. */
type Rotation = [number, number];
const facing = (c: City): Rotation => [-c.coords[0], -c.coords[1]];
const clampTilt = (v: number) => Math.max(-80, Math.min(80, v));
const wrap = (v: number) => ((((v + 180) % 360) + 360) % 360) - 180;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Lower case, without accents and spaces: "mexico city" finds the id mexicoCity, "Malaysia" finds Ipoh. */
const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[\s’'()-]+/g, '');

/**
 * Example places on a globe. The globe turns to the chosen place; it can be
 * dragged (sideways on touch screens, so the page still scrolls) or turned
 * with the arrow keys. The searchable list is the full alternative.
 */
export function DealMap() {
  const { t } = useI18n();
  const { x, xLang } = useExtra();
  const p = t.proof;
  const g = x.globe;
  const uid = useId();
  const { reducedMotion } = useSettings();
  const paused = useWorld((s) => s.paused);
  const [selected, setSelected] = useState<CityId>('amsterdam');
  const [rotation, setRotation] = useState<Rotation>(() => facing(CITIES[0]));
  const [query, setQuery] = useState('');
  const anim = useRef(0);
  const drag = useRef<{ id: number; x: number; y: number; from: Rotation } | null>(null);

  const city = CITIES.find((c) => c.id === selected)!;
  const src = SOURCES[city.source];

  const { sphere, graticule, land, project, visible } = useMemo(() => {
    const projection = geoOrthographic()
      .scale(RADIUS)
      .translate([SIZE / 2, SIZE / 2])
      .rotate([r1(rotation[0]), r1(rotation[1])])
      .clipAngle(90);
    const path = geoPath(projection).digits(1);
    const centre: [number, number] = [-rotation[0], -rotation[1]];
    return {
      sphere: path(SPHERE) ?? '',
      graticule: path(GRATICULE) ?? '',
      land: path(LAND) ?? '',
      project: (c: City) => {
        const pt = projection(c.coords);
        return pt ? ([r1(pt[0]), r1(pt[1])] as const) : null;
      },
      visible: (c: City) => geoDistance(c.coords, centre) < Math.PI / 2 - 0.03,
    };
  }, [rotation]);

  useEffect(() => () => cancelAnimationFrame(anim.current), []);

  /** Turn the globe to a rotation: eased over 0.9 s, or at once when motion is reduced or paused. */
  const turnTo = (to: Rotation) => {
    cancelAnimationFrame(anim.current);
    if (reducedMotion || paused) {
      setRotation(to);
      return;
    }
    const from = rotation;
    const dl = wrap(to[0] - from[0]);
    const dp = to[1] - from[1];
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 900);
      const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      setRotation([from[0] + dl * e, from[1] + dp * e]);
      if (k < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  };

  const choose = (c: City) => {
    setSelected(c.id);
    turnTo(facing(c));
  };

  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    const moves: Record<string, Rotation> = {
      ArrowLeft: [15, 0],
      ArrowRight: [-15, 0],
      ArrowUp: [0, -10],
      ArrowDown: [0, 10],
    };
    if (e.key === 'Home') {
      e.preventDefault();
      turnTo(facing(city));
      return;
    }
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    cancelAnimationFrame(anim.current);
    setRotation(([l, f]) => [wrap(l + m[0]), clampTilt(f + m[1])]);
  };

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    cancelAnimationFrame(anim.current);
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: rotation };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const scale = 180 / (e.currentTarget.getBoundingClientRect().width || SIZE);
    // On touch screens only the sideways part turns the globe: up and down scroll the page.
    const dy = e.pointerType === 'touch' ? 0 : e.clientY - d.y;
    setRotation([wrap(d.from[0] + (e.clientX - d.x) * scale), clampTilt(d.from[1] - dy * scale)]);
  };
  const onUp = (e: PointerEvent<SVGSVGElement>) => {
    if (drag.current?.id === e.pointerId) drag.current = null;
  };

  const q = norm(query);
  const matches = q
    ? CITIES.filter((c) => [p.cityNames[c.id], c.id, ...c.roles.map((r) => p.roles[r])].some((s) => norm(s).includes(q)))
    : CITIES;
  const away = !visible(city);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div>
        <div className="relative mx-auto max-w-[32rem]">
          <svg
            direction="ltr"
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            tabIndex={0}
            role="application"
            aria-labelledby={`${uid}-label`}
            onKeyDown={onKeyDown}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className="block h-auto w-full cursor-grab touch-pan-y select-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ocean active:cursor-grabbing"
          >
            <defs>
              <radialGradient id={`${uid}-sea`} cx="38%" cy="34%" r="75%">
                <stop offset="0%" stopColor="var(--c-ocean-soft)" />
                <stop offset="100%" stopColor="color-mix(in oklab, var(--c-ocean) 38%, var(--c-ocean-soft))" />
              </radialGradient>
            </defs>
            <path d={sphere} fill={`url(#${uid}-sea)`} />
            <path d={graticule} fill="none" stroke="var(--c-surface)" strokeOpacity={0.35} strokeWidth={0.6} />
            <path d={land} fill="var(--c-surface)" stroke="var(--c-line)" strokeWidth={0.7} />
            <path d={sphere} fill="none" stroke="var(--c-ink)" strokeOpacity={0.25} strokeWidth={1.5} />
            {CITIES.filter(visible).map((c) => {
              const pt = project(c);
              if (!pt) return null;
              const active = c.id === selected;
              return (
                <g key={c.id} transform={`translate(${pt[0]} ${pt[1]})`} onClick={() => choose(c)} className="cursor-pointer">
                  <circle r={14} fill="transparent" />
                  <circle r={active ? 9 : 6} fill={active ? 'var(--c-dough-deep)' : 'var(--c-ocean)'} stroke="var(--c-surface)" strokeWidth={2} />
                </g>
              );
            })}
            {!away &&
              (() => {
                const pt = project(city);
                if (!pt) return null;
                const right = pt[0] < SIZE * 0.62;
                return (
                  <text
                    x={pt[0] + (right ? 13 : -13)}
                    y={pt[1] + 5}
                    textAnchor={right ? 'start' : 'end'}
                    className="ui-text pointer-events-none"
                    fontSize={16}
                    fontWeight={700}
                    fill="var(--c-ink)"
                    stroke="var(--c-surface)"
                    strokeWidth={4}
                    paintOrder="stroke"
                  >
                    {p.cityNames[city.id]}
                  </text>
                );
              })()}
          </svg>
          {away && (
            <button
              type="button"
              onClick={() => turnTo(facing(city))}
              className="ui-text absolute bottom-2 left-1/2 flex min-h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-surface px-4 text-[0.9rem] font-semibold shadow ring-1 ring-line"
              lang={xLang}
            >
              <Crosshair aria-hidden="true" className="h-4 w-4" />
              {g.facing}
            </button>
          )}
        </div>
        <p id={`${uid}-label`} className="ui-text mx-auto mt-3 max-w-[32rem] text-center text-[0.85rem] text-ink-2" lang={xLang}>
          {fmt(g.label, { n: CITIES.length })}
        </p>
        <article className="mt-6 rounded-3xl bg-surface p-6 ring-1 ring-line" aria-live="polite">
          <h3 className="h-card">{p.cityNames[city.id]}</h3>
          <ul className="ui-text mt-3 flex flex-wrap gap-2 text-[0.8rem] font-semibold">
            {city.roles.map((r) => (
              <li key={r} className="rounded-full bg-panel px-3 py-1">
                {p.roles[r]}
              </li>
            ))}
          </ul>
          <p className="mt-4">{p.cityNotes[city.id]}</p>
          {src.url && (
            <p className="mt-3 text-[0.9rem]">
              {t.ui.footnote}: <ExternalLink href={src.url}>{src.title}</ExternalLink>
            </p>
          )}
        </article>
      </div>

      <div>
        <h3 className="ui-text text-[1rem] font-bold">{p.mapListLabel}</h3>
        <p className="mt-1 text-[0.9rem] text-ink-2">{p.mapPrompt}</p>
        <div className="mt-4">
          <label htmlFor={`${uid}-q`} className="ui-text block text-[0.9rem] font-semibold" lang={xLang}>
            {g.search}
          </label>
          <input
            id={`${uid}-q`}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-describedby={`${uid}-hint ${uid}-count`}
            autoComplete="off"
            className="ui-text mt-1.5 min-h-11 w-full rounded-xl bg-surface px-3 text-[1rem] ring-1 ring-line focus:ring-2 focus:ring-ink focus:outline-none"
          />
          <p id={`${uid}-hint`} className="mt-1 text-[0.85rem] text-ink-2" lang={xLang}>
            {g.searchHint}
          </p>
          <p id={`${uid}-count`} className="ui-text mt-2 text-[0.85rem] font-semibold" aria-live="polite" lang={xLang}>
            {matches.length ? fmt(g.shown, { n: matches.length, total: CITIES.length }) : g.none}
          </p>
        </div>
        <ul className="mt-3 grid grid-cols-1 gap-1 sm:grid-cols-2">
          {matches.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={c.id === selected}
                onClick={() => choose(c)}
                className={`ui-text flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-start text-[0.88rem] leading-tight ${
                  c.id === selected ? 'bg-ink font-semibold text-bg' : 'hover:bg-panel'
                }`}
              >
                <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${c.id === selected ? 'bg-bg' : 'bg-ocean'}`} />
                {p.cityNames[c.id]}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
