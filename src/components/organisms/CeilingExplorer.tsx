import { RotateCcw } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { INDICATORS, OVERSHOOT_VISUAL_CAP, type Indicator } from '../../content/facts';
import type { CeilingId } from '../../content/types';
import { CEILING_ICONS, CEILING_ORDER } from '../../data/doughnut';
import { useSettled } from '../../hooks/useSettled';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt, formatNumber } from '../../lib/format';
import { useWorld } from '../../store/world';
import { WorldStage } from '../../world/WorldStage';
import { Button } from '../atoms/Button';
import { useExtra } from '../molecules/Extra';

const CAP = OVERSHOOT_VISUAL_CAP * 100;
/** The track runs from 100% inside the boundary to the cap beyond it. */
const MIN = -100;
const at = (v: number) => ((Math.min(CAP, Math.max(MIN, v)) - MIN) / (CAP - MIN)) * 100;

/** One indicator as a bar from the boundary line: right and red beyond it, left and green inside. */
function BoundaryBar({ ind, lang }: { ind: Indicator; lang: string }) {
  const { x, xLang } = useExtra();
  const c = x.explore.ceiling;
  const v = ind.y2022 ?? 0;
  const zero = at(0);
  const end = at(v);
  const state = (n: number) => (n > 0 ? fmt(c.beyondBy, { v: `+${formatNumber(n, lang)}` }) : c.within);
  return (
    <li>
      <p lang={xLang} className="text-[0.98rem]">
        {x.indicators[ind.id]}
      </p>
      <div aria-hidden="true" className="relative mt-2 h-3.5 rounded-full bg-panel ring-1 ring-line" dir="ltr">
        <span
          className={`absolute inset-y-0 rounded-full ${v > 0 ? 'bg-over-fill' : 'bg-dough'}`}
          style={{ left: `${Math.min(zero, end)}%`, width: `${Math.abs(end - zero)}%` }}
        />
        {ind.y2000 !== null && <span className="absolute -inset-y-1 w-0.5 rounded-full bg-ink-2" style={{ left: `${at(ind.y2000)}%` }} />}
        <span className="absolute -inset-y-1.5 w-1 rounded-full bg-ink" style={{ left: `calc(${zero}% - 2px)` }} />
      </div>
      <p className="ui-text mt-1.5 text-[0.88rem] tabular-nums" lang={xLang}>
        <strong className={v > 0 ? 'text-over' : 'text-dough-deep'}>{state(v)}</strong>
        {ind.y2000 !== null && (
          <span className="text-ink-2">
            {' '}
            (2000: {ind.y2000 > 0 ? `+${formatNumber(ind.y2000, lang)}%` : c.within})
          </span>
        )}
      </p>
    </li>
  );
}

/**
 * "The ceiling": choose one of the nine planetary boundaries and read what it
 * is, what crossing it affects and what helps, with the 2022 data as bars.
 */
export function CeilingExplorer() {
  const { t, lang } = useI18n();
  const { x, xLang } = useExtra();
  const c = x.explore.ceiling;
  const d = t.doughnut;
  const uid = useId();
  const [chosen, setChosen] = useState<CeilingId>('climate');
  const [touched, setTouched] = useState(false);
  const selection = useWorld((s) => s.selection);
  const select = useWorld((s) => s.select);
  const id = selection?.kind === 'ceiling' ? selection.id : chosen;

  useEffect(() => () => useWorld.getState().select(null), []);

  const choose = (next: CeilingId) => {
    setTouched(true);
    setChosen(next);
    select({ kind: 'ceiling', id: next });
  };
  const reset = () => {
    setChosen('climate');
    select(null);
  };

  const rows = INDICATORS.filter((i) => i.dim === id);
  // The headline names the state only; the numbers stay per indicator, as in the paper.
  const beyond = rows.some((r) => (r.y2022 ?? 0) > 0);
  const capped = rows.some((r) => (r.y2022 ?? 0) > CAP);
  const Icon = CEILING_ICONS[id];
  const stateText = beyond ? x.world.beyond : c.within;
  const live = useSettled(fmt(c.live, { name: d.ceilings[id].name, state: stateText }));

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="space-y-6">
        <p className="lead" lang={xLang}>
          {c.goal}
        </p>
        <WorldStage view="shell" pickable className="aspect-[4/3] w-full overflow-hidden rounded-3xl bg-surface" />
        <fieldset>
          <legend className="ui-text mb-3 text-[1.05rem] font-bold" lang={xLang}>
            {c.prompt}
          </legend>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,10.5rem),1fr))] gap-2">
            {CEILING_ORDER.map((cid) => {
              const I = CEILING_ICONS[cid];
              const active = cid === id;
              return (
                <button
                  key={cid}
                  type="button"
                  aria-pressed={active}
                  onClick={() => choose(cid)}
                  className={`ui-text flex min-h-12 min-w-0 items-center gap-2.5 rounded-xl px-3 text-start text-[0.92rem] font-semibold transition-colors ${
                    active ? 'bg-ocean text-white dark:text-[#0b1a2a]' : 'bg-surface text-ink ring-1 ring-line hover:ring-ink-2'
                  }`}
                >
                  <I aria-hidden="true" className="h-5 w-5 shrink-0" />
                  <span className="min-w-0 hyphens-auto [overflow-wrap:anywhere]">{d.ceilings[cid].name}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
        <Button onClick={reset}>
          <RotateCcw aria-hidden="true" className="h-4 w-4" />
          <span lang={xLang}>{x.explore.reset}</span>
        </Button>
        <p className="sr-only" aria-live="polite">
          {touched ? live : ''}
        </p>
      </div>

      <article aria-labelledby={`${uid}-name`} className="rounded-3xl bg-surface p-5 ring-1 ring-line sm:p-7">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ocean-soft text-ocean">
            <Icon className="h-6 w-6" />
          </span>
          <div>
            <h3 id={`${uid}-name`} className="h-card">
              {d.ceilings[id].name}
            </h3>
            <p className={`ui-text text-[0.95rem] font-bold ${beyond ? 'text-over' : 'text-dough-deep'}`} lang={xLang}>
              {stateText}
            </p>
          </div>
        </div>

        <dl className="mt-6 space-y-5">
          <div>
            <dt className="ui-text font-bold" lang={xLang}>
              {c.what}
            </dt>
            <dd className="mt-1">
              {d.ceilings[id].short}
              <span className="mt-2 block border-s-4 border-ocean-soft ps-3 text-ink-2 italic">{d.ceilings[id].kid}</span>
            </dd>
          </div>
          <div>
            <dt className="ui-text font-bold" lang={xLang}>
              {c.affects}
            </dt>
            <dd className="mt-1">{d.ceilings[id].breach}</dd>
          </div>
          <div className="rounded-2xl bg-panel p-4">
            <dt className="ui-text font-bold" lang={xLang}>
              {c.helps}
            </dt>
            <dd className="mt-1" lang={xLang}>
              {c.helpsBy[id]}
            </dd>
          </div>
        </dl>

        <h4 className="ui-text mt-7 font-bold" lang={xLang}>
          {c.meterTitle}
        </h4>
        <ul className="mt-3 space-y-5">
          {rows.map((r) => (
            <BoundaryBar key={r.id} ind={r} lang={lang} />
          ))}
        </ul>
        <p className="ui-text mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.82rem] text-ink-2" lang={xLang}>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block h-3.5 w-1 rounded-full bg-ink" />
            {c.boundary}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block h-3.5 w-0.5 rounded-full bg-ink-2" />
            2000
          </span>
          <span>{x.world.sourceNote}</span>
        </p>
        {capped && (
          <p className="mt-2 text-[0.9rem] text-ink-2" lang={xLang}>
            {fmt(c.capNote, { cap: formatNumber(CAP, lang) })}
          </p>
        )}
      </article>
    </div>
  );
}
