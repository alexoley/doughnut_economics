import { Plus, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import type { CeilingId, NeedId } from '../../content/types';
import { CEILING_ICONS, CEILING_ORDER, NEED_ICONS, NEED_ORDER } from '../../data/doughnut';
import { useSettled } from '../../hooks/useSettled';
import { useI18n } from '../../i18n/I18nProvider';
import { C, CEILING_SEGMENTS, NEED_SEGMENTS, R, SIZE, ringPath, type Segment } from '../../lib/doughnutGeometry';
import { fmt } from '../../lib/format';
import { useWorld } from '../../store/world';
import { CEILING_SHAPE, NEED_SHAPE } from '../../world/shapes';
import { WorldStage } from '../../world/WorldStage';
import { Button } from '../atoms/Button';
import { useExtra } from '../molecules/Extra';

type Piece = { kind: 'need'; id: NeedId } | { kind: 'ceiling'; id: CeilingId };
const ALL: Piece[] = [
  ...NEED_ORDER.map((id): Piece => ({ kind: 'need', id })),
  ...CEILING_ORDER.map((id): Piece => ({ kind: 'ceiling', id })),
];
const same = (a: Piece, b: Piece) => a.kind === b.kind && a.id === b.id;

/**
 * "Build the Doughnut": add the twelve needs and the nine boundaries one by
 * one (in order, or any piece from the lists). The 3D world, the blueprint
 * diagram and the text version all show the same pieces.
 */
export function BuildDoughnut() {
  const { t } = useI18n();
  const { x, xLang } = useExtra();
  const b = x.build;
  const d = t.doughnut;
  const uid = useId();
  const [built, setBuilt] = useState<Piece[]>([]);
  const [touched, setTouched] = useState(false);

  const has = (p: Piece) => built.some((q) => same(p, q));
  const next = ALL.find((p) => !has(p));
  const needs = NEED_ORDER.filter((id) => has({ kind: 'need', id }));
  const ceilings = CEILING_ORDER.filter((id) => has({ kind: 'ceiling', id }));
  const n = built.length;
  const total = ALL.length;
  const complete = n === total;
  const name = (p: Piece) => (p.kind === 'need' ? d.needs[p.id].name : d.ceilings[p.id].name);

  // The world shows only what has been built, from the first piece on; the whole world returns on leaving.
  useEffect(() => {
    if (touched) useWorld.getState().setBuilt({ needs, ceilings });
    // needs/ceilings are derived from `built`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [built, touched]);
  useEffect(() => () => useWorld.getState().setBuilt(null), []);

  const add = (p: Piece) => {
    setTouched(true);
    const after = [...built.filter((q) => !same(p, q)), p];
    setBuilt(after);
    const w = useWorld.getState();
    if (after.length === total) w.cheer();
    else w.showFigure(p.kind === 'need' ? NEED_SHAPE[p.id] : CEILING_SHAPE[p.id]);
  };
  const toggle = (p: Piece) => {
    if (has(p)) {
      setTouched(true);
      setBuilt(built.filter((q) => !same(p, q)));
    } else add(p);
  };
  const addRest = () => {
    setTouched(true);
    setBuilt([...built, ...ALL.filter((p) => !has(p))]);
    useWorld.getState().cheer();
  };
  const reset = () => {
    setTouched(true);
    setBuilt([]);
  };

  const list = (ids: string[]) => (ids.length ? ids.join(', ') : b.none);
  const live = useSettled(
    fmt(b.live, {
      n,
      total,
      needs: list(needs.map((id) => d.needs[id].name)),
      ceilings: list(ceilings.map((id) => d.ceilings[id].name)),
    }),
  );

  const segment = (s: Segment) => {
    const isNeed = s.kind === 'need';
    const on = has(isNeed ? { kind: 'need', id: s.id as NeedId } : { kind: 'ceiling', id: s.id as CeilingId });
    const Icon = isNeed ? NEED_ICONS[s.id as NeedId] : CEILING_ICONS[s.id as CeilingId];
    return (
      <g key={s.id} className={`build-piece ${on ? 'is-on' : ''}`} style={{ transformOrigin: `${s.cx}px ${s.cy}px` }}>
        <path
          d={s.path}
          fill={on ? (isNeed ? 'var(--c-sand)' : 'color-mix(in oklab, var(--c-ocean) 38%, var(--c-surface))') : 'none'}
          stroke={on ? 'var(--c-ink)' : 'var(--c-ink-2)'}
          strokeWidth={on ? 1.5 : 1.5}
          strokeDasharray={on ? undefined : '6 6'}
          opacity={on ? 1 : 0.55}
        />
        {on && <Icon x={s.cx - 13} y={s.cy - 13} width={26} height={26} color="var(--c-ink)" strokeWidth={1.8} aria-hidden="true" focusable="false" />}
      </g>
    );
  };

  const pickButton = (p: Piece) => {
    const Icon = p.kind === 'need' ? NEED_ICONS[p.id] : CEILING_ICONS[p.id];
    const on = has(p);
    return (
      <li key={p.id}>
        <button
          type="button"
          aria-pressed={on}
          onClick={() => toggle(p)}
          className={`ui-text flex min-h-11 w-full min-w-0 items-center gap-2 rounded-xl px-3 text-start text-[0.88rem] font-semibold transition-colors ${
            on
              ? p.kind === 'need'
                ? 'bg-sand text-[#0f2740]'
                : 'bg-ocean text-white dark:text-[#0b1a2a]'
              : 'bg-surface text-ink ring-1 ring-line ring-inset hover:ring-ink-2'
          }`}
        >
          <Icon aria-hidden="true" className="h-4.5 w-4.5 shrink-0" />
          <span className="min-w-0 hyphens-auto [overflow-wrap:anywhere]">{name(p)}</span>
        </button>
      </li>
    );
  };

  return (
    <div>
      <p className="lead prose-width" lang={xLang}>
        {b.goal}
      </p>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <WorldStage view="what" className="aspect-square w-full overflow-hidden rounded-3xl bg-panel lg:[@media(min-height:44rem)]:sticky lg:[@media(min-height:44rem)]:top-20" />

        <div className="space-y-6">
          <div>
            <p className="ui-text font-bold" lang={xLang}>
              {fmt(b.progress, { n, total })}
            </p>
            <div aria-hidden="true" className="mt-2 h-2.5 overflow-hidden rounded-full bg-panel ring-1 ring-line">
              <span className="block h-full rounded-full bg-dough transition-[width] duration-300" style={{ width: `${(n / total) * 100}%` }} />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {next ? (
              <Button variant="primary" onClick={() => add(next)} className="min-h-12 text-[1rem]">
                <Plus aria-hidden="true" className="h-5 w-5" />
                <span lang={xLang}>{fmt(b.addNext, { name: name(next) })}</span>
              </Button>
            ) : (
              <p className="ui-text flex min-h-12 items-center gap-2 rounded-full bg-panel px-5 font-bold text-dough-deep" lang={xLang}>
                <Sparkles aria-hidden="true" className="h-5 w-5" />
                {fmt(b.progress, { n, total })}
              </p>
            )}
            {next && n > 0 && (
              <Button onClick={addRest}>
                <span lang={xLang}>{b.addAll}</span>
              </Button>
            )}
            <Button onClick={reset}>
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              <span lang={xLang}>{b.reset}</span>
            </Button>
          </div>

          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={fmt(b.diagramLabel, { n, total })} className="mx-auto block h-auto w-full max-w-[20rem]">
            <g transform={`translate(${C} ${C})`}>
              <circle r={R.hole} fill="var(--c-surface)" stroke="var(--c-ink-2)" strokeDasharray="4 6" opacity={0.6} />
              <path
                d={ringPath(R.foundation + 2, R.ceiling - 2)}
                fill="var(--c-dough)"
                className="transition-opacity duration-500"
                opacity={complete ? 0.95 : 0.12 + (0.5 * n) / total}
              />
              {NEED_SEGMENTS.map(segment)}
              {CEILING_SEGMENTS.map(segment)}
            </g>
          </svg>

          <div>
            <p className="ui-text font-bold" lang={xLang}>
              {b.pick}
            </p>
            <p className="ui-text mt-3 text-[0.85rem] font-bold text-ink-2" lang={xLang}>
              {b.foundationTitle}
            </p>
            <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(min(100%,10.5rem),1fr))] gap-2">{ALL.filter((p) => p.kind === 'need').map(pickButton)}</ul>
            <p className="ui-text mt-4 text-[0.85rem] font-bold text-ink-2" lang={xLang}>
              {b.ceilingTitle}
            </p>
            <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(min(100%,10.5rem),1fr))] gap-2">{ALL.filter((p) => p.kind === 'ceiling').map(pickButton)}</ul>
          </div>
          <p className="sr-only" aria-live="polite" lang={xLang}>
            {touched ? live : ''}
          </p>
        </div>
      </div>

      {complete && (
        <div className="mt-8 rounded-3xl bg-panel p-6 ring-2 ring-dough">
          <p className="text-[1.08rem] font-semibold" lang={xLang}>
            {b.done}
          </p>
          <a href="#chart-title" className="ui-text mt-3 inline-block font-semibold text-ocean underline underline-offset-4" lang={xLang}>
            {b.seeChart}
          </a>
        </div>
      )}

      <details className="mt-8 rounded-2xl bg-surface p-5 ring-1 ring-line">
        <summary className="ui-text cursor-pointer font-bold" lang={xLang}>
          {b.textVersion}
        </summary>
        <div className="mt-4 grid gap-6 md:grid-cols-2" id={`${uid}-text`}>
          {(
            [
              ['need', b.foundationTitle, needs],
              ['ceiling', b.ceilingTitle, ceilings],
            ] as const
          ).map(([kind, title, ids]) => (
            <div key={kind}>
              <h3 className="ui-text font-bold" lang={xLang}>
                {title}
              </h3>
              {ids.length === 0 ? (
                <p className="mt-2 text-ink-2" lang={xLang}>
                  {b.none}
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {ids.map((id) => (
                    <li key={id}>
                      <strong>{kind === 'need' ? d.needs[id as NeedId].name : d.ceilings[id as CeilingId].name}</strong> —{' '}
                      {kind === 'need' ? d.needs[id as NeedId].short : d.ceilings[id as CeilingId].short}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
