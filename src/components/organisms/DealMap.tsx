import { geoAzimuthalEqualArea, geoEqualEarth, geoPath } from 'd3-geo';
import type { FeatureCollection, MultiPoint } from 'geojson';
import { useMemo, useState } from 'react';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import land110 from 'world-atlas/land-110m.json';
import type { CityId } from '../../content/types';
import { CITIES } from '../../data/cities';
import { SOURCES } from '../../data/sources';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt } from '../../lib/format';
import { ExternalLink } from '../atoms/ExternalLink';
import { SegmentedControl } from '../molecules/SegmentedControl';

const W = 800;
const H = 440;
const topo = land110 as unknown as Topology<{ land: GeometryCollection }>;
const LAND = feature(topo, topo.objects.land) as unknown as FeatureCollection;
const EUROPE_BOX: MultiPoint = {
  type: 'MultiPoint',
  coordinates: [
    [-9, 36],
    [45, 36],
    [45, 60],
    [-9, 60],
  ],
};

type View = 'world' | 'europe';

/**
 * Map of example places. The SVG is a picture for sighted pointer users;
 * the list beside it is the accessible control, and both share selection.
 */
export function DealMap() {
  const { t } = useI18n();
  const p = t.proof;
  const [view, setView] = useState<View>('europe');
  const [selected, setSelected] = useState<CityId>('amsterdam');

  const { landPath, project } = useMemo(() => {
    const projection =
      view === 'world'
        ? geoEqualEarth().fitExtent(
            [
              [8, 8],
              [W - 8, H - 8],
            ],
            LAND,
          )
        : geoAzimuthalEqualArea()
            .rotate([-16, -49])
            .fitExtent(
              [
                [30, 30],
                [W - 30, H - 30],
              ],
              EUROPE_BOX,
            );
    // Clip to the frame and round to 0.1 px: the land shape is identical on screen,
    // but the path (also written into the prerendered HTML) is several times smaller.
    projection.clipExtent([
      [0, 0],
      [W, H],
    ]);
    // Marker positions are rounded too, so Node and the browser produce identical markup.
    const project = (c: [number, number]) => {
      const p = projection(c);
      return p ? ([Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10] as [number, number]) : null;
    };
    return { landPath: geoPath(projection).digits(1)(LAND) ?? '', project };
  }, [view]);

  const visible = view === 'world' ? CITIES : CITIES.filter((c) => c.inEurope || c.id === 'yerevan');
  const city = CITIES.find((c) => c.id === selected)!;
  const src = SOURCES[city.source];

  return (
    <div>
      <SegmentedControl
        label={p.mapTitle}
        value={view}
        onChange={setView}
        options={[
          { value: 'europe', label: p.mapEurope },
          { value: 'world', label: p.mapWorld },
        ]}
      />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div>
          <svg
            direction="ltr"
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={fmt(p.mapLabel, { n: CITIES.length })}
            className="h-auto w-full rounded-3xl bg-ocean-soft"
          >
            <path d={landPath} fill="var(--c-surface)" stroke="var(--c-line)" strokeWidth={0.8} />
            {visible.map((c) => {
              const pt = project(c.coords);
              if (!pt) return null;
              const active = c.id === selected;
              return (
                <g key={c.id} transform={`translate(${pt[0]} ${pt[1]})`} onClick={() => setSelected(c.id)} className="cursor-pointer">
                  <circle r={16} fill="transparent" />
                  <circle
                    r={active ? 10 : 7}
                    fill={active ? 'var(--c-dough-deep)' : 'var(--c-ocean)'}
                    stroke="var(--c-surface)"
                    strokeWidth={2}
                  />
                  {active && (
                    <text
                      x={14}
                      y={5}
                      className="ui-text"
                      fontSize={17}
                      fontWeight={700}
                      fill="var(--c-ink)"
                      stroke="var(--c-surface)"
                      strokeWidth={4}
                      paintOrder="stroke"
                    >
                      {p.cityNames[c.id]}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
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
          <ul className="mt-4 grid grid-cols-1 gap-1 sm:grid-cols-2">
            {CITIES.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={c.id === selected}
                  onClick={() => {
                    setSelected(c.id);
                    if (!c.inEurope && c.id !== 'yerevan') setView('world');
                  }}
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
    </div>
  );
}
