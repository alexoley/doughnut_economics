import { useId, useRef, useState, type KeyboardEvent } from 'react';
import type { CeilingId, NeedId } from '../../content/types';
import { CEILING_ICONS, CEILING_STATUS_2025, NEED_ICONS } from '../../data/doughnut';
import { useI18n } from '../../i18n/I18nProvider';
import {
  ALL_SEGMENTS,
  C,
  CEILING_SEGMENTS,
  NEED_SEGMENTS,
  R,
  SIZE,
  ringPath,
  wedgePath,
  type Segment,
} from '../../lib/doughnutGeometry';
import { Badge } from '../atoms/Badge';
import { SegmentedControl } from '../molecules/SegmentedControl';

type View = 'chart' | 'list';

/**
 * Interactive Doughnut: 12 social-foundation segments + 9 ecological-ceiling
 * segments. One tab stop for the whole chart; arrow keys move between
 * segments (roving tabindex) and selection follows focus.
 * A list view offers the same content without the diagram.
 */
export function DoughnutChart({ initialIndex = 0 }: { initialIndex?: number }) {
  const { t } = useI18n();
  const d = t.doughnut;
  const uid = useId();
  const [selected, setSelected] = useState(initialIndex);
  const [showWorld, setShowWorld] = useState(false);
  const [view, setView] = useState<View>('chart');
  const refs = useRef<(SVGGElement | null)[]>([]);

  const total = ALL_SEGMENTS.length;
  const seg = ALL_SEGMENTS[selected];

  const nameOf = (s: Segment) => (s.kind === 'need' ? d.needs[s.id as NeedId].name : d.ceilings[s.id as CeilingId].name);
  const statusOf = (s: Segment) =>
    s.kind === 'need' ? d.statusShortfall : CEILING_STATUS_2025[s.id as CeilingId] === 'breached' ? d.statusBreached : d.statusWithin;
  const ringOf = (s: Segment) => (s.kind === 'need' ? `${d.foundation}, ${d.ringFoundation}` : `${d.ceiling}, ${d.ringCeiling}`);

  const focusSeg = (i: number) => {
    const next = (i + total) % total;
    setSelected(next);
    refs.current[next]?.focus();
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const map: Record<string, () => void> = {
      ArrowRight: () => focusSeg(i + 1),
      ArrowDown: () => focusSeg(i + 1),
      ArrowLeft: () => focusSeg(i - 1),
      ArrowUp: () => focusSeg(i - 1),
      Home: () => focusSeg(0),
      End: () => focusSeg(total - 1),
      Enter: () => setSelected(i),
      ' ': () => setSelected(i),
    };
    const fn = map[e.key];
    if (fn) {
      e.preventDefault();
      fn();
    }
  };

  const renderSegment = (s: Segment) => {
    const isSel = s.index === selected;
    const Icon = s.kind === 'need' ? NEED_ICONS[s.id as NeedId] : CEILING_ICONS[s.id as CeilingId];
    const fill =
      s.kind === 'need'
        ? isSel
          ? 'var(--c-sand)'
          : 'color-mix(in oklab, var(--c-sand) 45%, var(--c-surface))'
        : isSel
          ? 'color-mix(in oklab, var(--c-ocean) 42%, var(--c-surface))'
          : 'color-mix(in oklab, var(--c-ocean) 16%, var(--c-surface))';
    const breached = s.kind === 'ceiling' && CEILING_STATUS_2025[s.id as CeilingId] === 'breached';
    return (
      <g
        key={s.id}
        ref={(el) => {
          refs.current[s.index] = el;
        }}
        role="button"
        tabIndex={isSel ? 0 : -1}
        aria-pressed={isSel}
        aria-label={`${nameOf(s)} — ${ringOf(s)}${showWorld ? `; ${statusOf(s)}` : ''}`}
        data-testid={`segment-${s.id}`}
        className="doughnut-seg cursor-pointer outline-none"
        onClick={() => setSelected(s.index)}
        onFocus={() => setSelected(s.index)}
        onKeyDown={(e) => onKey(e, s.index)}
      >
        <path
          d={s.path}
          className="seg-shape transition-[fill] duration-200"
          fill={fill}
          stroke={isSel ? 'var(--c-ink)' : 'none'}
          strokeWidth={isSel ? 2.5 : 0}
        />
        {showWorld && s.kind === 'need' && (
          <path d={wedgePath(s, R.needInner, R.shortfallOuter)} fill="var(--c-short-fill)" opacity={0.9} />
        )}
        {showWorld && breached && <path d={wedgePath(s, R.ceilOuter + 3, R.overshootOuter)} fill="var(--c-over-fill)" />}
        <Icon
          x={s.cx - 11}
          y={s.cy - 11 + (showWorld && s.kind === 'need' ? 8 : 0)}
          width={22}
          height={22}
          color="var(--c-ink)"
          strokeWidth={1.8}
          aria-hidden="true"
          focusable="false"
        />
      </g>
    );
  };

  const listItem = (s: Segment) => {
    const Icon = s.kind === 'need' ? NEED_ICONS[s.id as NeedId] : CEILING_ICONS[s.id as CeilingId];
    return (
      <li key={s.id}>
        <button
          type="button"
          aria-pressed={s.index === selected}
          onClick={() => setSelected(s.index)}
          className={`ui-text flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-start text-[0.95rem] ${
            s.index === selected ? 'bg-surface font-semibold ring-2 ring-ink' : 'hover:bg-surface'
          }`}
        >
          <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>{nameOf(s)}</span>
          {showWorld && <span className="ms-auto text-[0.8rem] font-normal text-ink-2">{statusOf(s)}</span>}
        </button>
      </li>
    );
  };

  const SelIcon = seg.kind === 'need' ? NEED_ICONS[seg.id as NeedId] : CEILING_ICONS[seg.id as CeilingId];
  const breachedSel = seg.kind === 'ceiling' && CEILING_STATUS_2025[seg.id as CeilingId] === 'breached';

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <SegmentedControl
          label={d.title}
          value={view}
          onChange={setView}
          options={[
            { value: 'chart', label: t.ui.chartView },
            { value: 'list', label: t.ui.listView },
          ]}
        />
        <label className="ui-text inline-flex min-h-11 cursor-pointer items-center gap-3 text-[0.95rem] font-semibold">
          <input
            type="checkbox"
            role="switch"
            checked={showWorld}
            onChange={(e) => setShowWorld(e.target.checked)}
            className="h-5 w-5 accent-[var(--c-over)]"
          />
          {d.showWorldState}
        </label>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          {view === 'chart' ? (
            <figure className="m-0">
              <svg
                direction="ltr"
                viewBox={`0 0 ${SIZE} ${SIZE}`}
                className="mx-auto block h-auto w-full max-w-[34rem]"
                role="group"
                aria-label={d.title}
                aria-describedby={`${uid}-desc ${uid}-instr`}
              >
                <desc id={`${uid}-desc`}>{d.desc}</desc>
                <defs>
                  <path id={`${uid}-arc`} d={`M ${C - 182} ${C} A 182 182 0 0 1 ${C + 182} ${C}`} />
                </defs>
                <g transform={`translate(${C} ${C})`}>
                  {/* safe and just space */}
                  <path d={ringPath(R.foundation, R.ceiling)} fill="var(--c-dough)" />
                  <circle r={R.foundation} fill="none" stroke="var(--c-dough-deep)" strokeWidth={3} />
                  <circle r={R.ceiling} fill="none" stroke="var(--c-dough-deep)" strokeWidth={3} />
                  {NEED_SEGMENTS.map(renderSegment)}
                  {CEILING_SEGMENTS.map(renderSegment)}
                </g>
                <text aria-hidden="true" className="ui-text" fontSize={15} fontWeight={700} fill="var(--c-on-dough)" letterSpacing="0.02em">
                  <textPath href={`#${uid}-arc`} startOffset="50%" textAnchor="middle">
                    {d.safeSpace}
                  </textPath>
                </text>
              </svg>
              <figcaption id={`${uid}-instr`} className="ui-text mt-3 text-center text-[0.85rem] text-ink-2">
                {d.instructions}
              </figcaption>
            </figure>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="ui-text mb-2 text-[1rem] font-bold">{d.foundation}</h3>
                <ul className="flex flex-col gap-1">{NEED_SEGMENTS.map(listItem)}</ul>
              </div>
              <div>
                <h3 className="ui-text mb-2 text-[1rem] font-bold">{d.ceiling}</h3>
                <ul className="flex flex-col gap-1">{CEILING_SEGMENTS.map(listItem)}</ul>
              </div>
            </div>
          )}

          <ul className="ui-text mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[0.85rem]" aria-label="Legend">
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="h-3.5 w-3.5 rounded-sm bg-sand" />
              {d.foundation}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="h-3.5 w-3.5 rounded-sm bg-[color-mix(in_oklab,var(--c-ocean)_42%,var(--c-surface))]" />
              {d.ceiling}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="h-3.5 w-3.5 rounded-sm bg-dough" />
              {d.safeSpace}
            </li>
            {showWorld && (
              <>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-3.5 w-3.5 rounded-sm bg-short-fill" />
                  {d.shortfall}
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-3.5 w-3.5 rounded-sm bg-over-fill" />
                  {d.overshoot}
                </li>
              </>
            )}
          </ul>
          {showWorld && <p className="mt-3 text-[0.88rem] leading-snug text-ink-2">{d.worldStateNote}</p>}
        </div>

        <article
          className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8"
          aria-label={nameOf(seg)}
          data-testid="doughnut-details"
        >
          <p className="ui-text text-[0.85rem] font-semibold text-ink-2">{ringOf(seg)}</p>
          <h3 className="h-card mt-2 flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                seg.kind === 'need' ? 'bg-sand' : 'bg-ocean-soft'
              }`}
            >
              <SelIcon className="h-5 w-5" />
            </span>
            {nameOf(seg)}
          </h3>
          <p className="mt-4">{seg.kind === 'need' ? d.needs[seg.id as NeedId].short : d.ceilings[seg.id as CeilingId].short}</p>
          {showWorld && (
            <p className="ui-text mt-3 flex flex-wrap items-center gap-2 text-[0.9rem] font-semibold">
              <span className={seg.kind === 'need' || breachedSel ? 'text-over' : 'text-dough-deep'}>{statusOf(seg)}</span>
              <Badge kind={seg.kind === 'need' ? 'official' : 'estimate'} />
            </p>
          )}
          <dl className="mt-5 flex flex-col gap-4">
            {seg.kind === 'need' ? (
              <>
                <div className="border-s-4 border-short-fill ps-4">
                  <dt className="ui-text text-[0.9rem] font-bold">{d.whenMissing}</dt>
                  <dd className="mt-1">{d.needs[seg.id as NeedId].lack}</dd>
                </div>
                <div className="border-s-4 border-dough ps-4">
                  <dt className="ui-text text-[0.9rem] font-bold">{d.whenPresent}</dt>
                  <dd className="mt-1">{d.needs[seg.id as NeedId].have}</dd>
                </div>
              </>
            ) : (
              <div className="border-s-4 border-over-fill ps-4">
                <dt className="ui-text text-[0.9rem] font-bold">{d.whenBreached}</dt>
                <dd className="mt-1">{d.ceilings[seg.id as CeilingId].breach}</dd>
              </div>
            )}
          </dl>
          <p className="ui-text mt-6 text-[0.8rem] text-ink-2" aria-hidden="true">
            {selected + 1} / {total}
          </p>
        </article>
      </div>
    </div>
  );
}
