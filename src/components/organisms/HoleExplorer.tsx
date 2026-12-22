import { RotateCcw } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { INDICATORS, type Indicator } from '../../content/facts';
import type { NeedId } from '../../content/types';
import { NEED_CONDITION, socialValue } from '../../data/conditions';
import { NEED_ICONS, NEED_ORDER } from '../../data/doughnut';
import { useSettled } from '../../hooks/useSettled';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt, formatNumber } from '../../lib/format';
import { useWorld } from '../../store/world';
import { WorldStage } from '../../world/WorldStage';
import { Button } from '../atoms/Button';
import { useExtra } from '../molecules/Extra';

/** One indicator, 2000 → 2022, in words. */
function IndicatorLine({ ind, lang }: { ind: Indicator; lang: string }) {
  const { x, xLang } = useExtra();
  const h = x.explore.hole;
  const n = (v: number) => socialValue(ind.id, v, (num) => formatNumber(num, lang));
  if (ind.y2022 === null)
    return (
      <li className="text-ink-2" lang={xLang}>
        {x.indicators[ind.id]} — {h.noData}
      </li>
    );
  return (
    <li lang={xLang}>
      <strong className="ui-text tabular-nums">{n(ind.y2022)}</strong> {x.indicators[ind.id]}
      <span className="ui-text ms-2 inline-block text-[0.85rem] text-ink-2 tabular-nums">
        (2000 → 2022: {ind.y2000 === null ? h.noData : fmt(h.change, { a: n(ind.y2000), b: n(ind.y2022) })}
        {ind.laterStart ? `; ${fmt(h.laterStart, { year: ind.laterStart })}` : ''})
      </span>
    </li>
  );
}

/**
 * "The hole": choose one of the twelve needs and see how many people live
 * without it, as conditions (a light that stays off, a dry tap), never people.
 * The same choice turns the 3D world to that sector.
 */
export function HoleExplorer() {
  const { t, lang } = useI18n();
  const { x, xLang } = useExtra();
  const h = x.explore.hole;
  const d = t.doughnut;
  const uid = useId();
  const [chosen, setChosen] = useState<NeedId>('food');
  const [touched, setTouched] = useState(false);
  const selection = useWorld((s) => s.selection);
  const select = useWorld((s) => s.select);
  // A need clicked in the 3D world shows here too.
  const need = selection?.kind === 'need' ? selection.id : chosen;

  useEffect(() => () => useWorld.getState().select(null), []);

  const choose = (id: NeedId) => {
    setTouched(true);
    setChosen(id);
    select({ kind: 'need', id });
  };
  const reset = () => {
    setChosen('food');
    select(null);
  };

  const cond = NEED_CONDITION[need];
  const main = INDICATORS.find((i) => i.id === cond.indicator)!;
  const value = main.y2022 ?? 0;
  const k = Math.round(value);
  const rows = INDICATORS.filter((i) => i.dim === need);
  const Icon = NEED_ICONS[need];
  const Met = cond.met;
  const Missing = cond.missing;
  const faded = cond.met === cond.missing;
  const shown = socialValue(main.id, value, (v) => formatNumber(v, lang));
  const live = useSettled(fmt(h.live, { name: d.needs[need].name, value: shown, label: x.indicators[main.id] }));

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="space-y-6">
        <p className="lead" lang={xLang}>
          {h.goal}
        </p>
        <WorldStage view="hole" pickable className="aspect-[4/3] w-full overflow-hidden rounded-3xl bg-panel" />
        <fieldset>
          <legend className="ui-text mb-3 text-[1.05rem] font-bold" lang={xLang}>
            {h.prompt}
          </legend>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,10.5rem),1fr))] gap-2">
            {NEED_ORDER.map((id) => {
              const I = NEED_ICONS[id];
              const active = id === need;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => choose(id)}
                  className={`ui-text flex min-h-12 min-w-0 items-center gap-2.5 rounded-xl px-3 text-start text-[0.92rem] font-semibold transition-colors ${
                    active ? 'bg-ink text-bg' : 'bg-surface text-ink ring-1 ring-line hover:ring-ink-2'
                  }`}
                >
                  <I aria-hidden="true" className="h-5 w-5 shrink-0" />
                  <span className="min-w-0 hyphens-auto [overflow-wrap:anywhere]">{d.needs[id].name}</span>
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
          <span aria-hidden="true" className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sandpanel text-short">
            <Icon className="h-6 w-6" />
          </span>
          <h3 id={`${uid}-name`} className="h-card">
            {d.needs[need].name}
          </h3>
        </div>
        <p className="mt-3 text-ink-2">{d.needs[need].short}</p>

        <figure className="mt-6">
          <p className="ui-text">
            <span className="block text-[2rem] leading-none font-extrabold tabular-nums">{shown}</span>
            <span className="mt-1 block text-[1.02rem] font-semibold" lang={xLang}>
              {x.indicators[main.id]}
            </span>
          </p>
          {cond.kind === 'share' ? (
            <>
              <div aria-hidden="true" className="mt-4 grid max-w-[22rem] grid-cols-10 gap-[3px]">
                {Array.from({ length: 100 }, (_, i) =>
                  i < k ? (
                    <span key={i} className="grid aspect-square place-items-center rounded-[4px] border border-dashed border-short text-short">
                      <Missing className={`h-[70%] w-[70%] ${faded ? 'opacity-45' : ''}`} strokeWidth={2.2} />
                    </span>
                  ) : (
                    <span key={i} className="grid aspect-square place-items-center rounded-[4px] bg-dough text-[#0d3b2e]">
                      <Met className="h-[70%] w-[70%]" strokeWidth={2.2} />
                    </span>
                  ),
                )}
              </div>
              <figcaption className="ui-text mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.88rem] text-ink-2" lang={xLang}>
                <span>{h.gridCaption}</span>
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="inline-block h-3.5 w-3.5 rounded-[3px] bg-dough" />
                  {h.met}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="inline-block h-3.5 w-3.5 rounded-[3px] border border-dashed border-short" />
                  {h.missing}
                </span>
              </figcaption>
            </>
          ) : (
            <>
              <div aria-hidden="true" className="relative mt-4 h-4 max-w-[22rem] overflow-hidden rounded-full bg-panel ring-1 ring-line">
                <span className="absolute inset-y-0 start-0 rounded-full bg-short" style={{ width: `${value}%` }} />
              </div>
              <figcaption className="mt-3 text-[0.95rem] text-ink-2" lang={xLang}>
                {h.indexNote}
              </figcaption>
            </>
          )}
        </figure>
        <p className="mt-4 text-[0.95rem] text-ink-2" lang={xLang}>
          {h.conditionsNote}
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-sandpanel p-4">
            <h4 className="ui-text font-bold" lang={xLang}>
              {h.without}
            </h4>
            <p className="mt-1">{d.needs[need].lack}</p>
          </div>
          <div className="rounded-2xl bg-panel p-4">
            <h4 className="ui-text font-bold" lang={xLang}>
              {h.with}
            </h4>
            <p className="mt-1">{d.needs[need].have}</p>
          </div>
        </div>

        <h4 className="ui-text mt-6 font-bold" lang={xLang}>
          {h.otherTitle}
        </h4>
        <ul className="mt-2 space-y-2">
          {rows.map((r) => (
            <IndicatorLine key={r.id} ind={r} lang={lang} />
          ))}
        </ul>
        <p className="ui-text mt-3 text-[0.82rem] text-ink-2" lang={xLang}>
          {x.world.sourceNote}
        </p>
      </article>
    </div>
  );
}
