import { useEffect, useId, useState, type ReactNode } from 'react';
import { INDICATORS, OVERSHOOT_VISUAL_CAP, type DataYear, type Indicator } from '../../content/facts';
import type { CeilingId, NeedId } from '../../content/types';
import { socialValue } from '../../data/conditions';
import { CEILING_ORDER, NEED_ORDER } from '../../data/doughnut';
import { useSettled } from '../../hooks/useSettled';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt, formatNumber } from '../../lib/format';
import { CONDITION_2022, conditionFromData, useWorld } from '../../store/world';
import { WorldStage } from '../../world/WorldStage';
import { useExtra } from '../molecules/Extra';
import { SegmentedControl } from '../molecules/SegmentedControl';

const CAP = OVERSHOOT_VISUAL_CAP * 100;
const MIN = -100;
/** Ecological track: from 100% inside the boundary to the cap beyond it. */
const at = (v: number) => ((Math.min(CAP, Math.max(MIN, v)) - MIN) / (CAP - MIN)) * 100;
const valueIn = (ind: Indicator, year: DataYear) => (year === 2000 ? ind.y2000 : ind.y2022);

const SOCIAL = INDICATORS.filter((i) => i.kind === 'social');
const ECO = INDICATORS.filter((i) => i.kind === 'ecological');
const count = (list: Indicator[], trend: Indicator['trend']) => list.filter((i) => i.trend === trend).length;

/**
 * "The world in 2000 and in 2022": two states only, as the study reports them.
 * One switch drives the world, the bars (one per indicator, never averaged
 * across unlike indicators) and the table.
 */
export function DataYears() {
  const { t, lang } = useI18n();
  const { x, xLang } = useExtra();
  const y = x.years;
  const d = t.doughnut;
  const uid = useId();
  const [year, setYear] = useState<DataYear>(2022);
  const [touched, setTouched] = useState(false);
  const other: DataYear = year === 2022 ? 2000 : 2022;

  useEffect(() => {
    if (touched) useWorld.getState().setCondition(conditionFromData(year));
  }, [year, touched]);
  useEffect(() => () => useWorld.getState().setCondition(CONDITION_2022), []);

  const live = useSettled(fmt(y.live, { year }));
  const num = (v: number) => formatNumber(v, lang);
  const social = (ind: Indicator, v: number) => socialValue(ind.id, v, num);
  const eco = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${num(Math.abs(v))}%`;
  const capped = ECO.some((i) => Math.max(i.y2000 ?? 0, i.y2022 ?? 0) > CAP);

  const socialRow = (ind: Indicator) => {
    const v = valueIn(ind, year);
    const o = valueIn(ind, other);
    if (ind.y2000 === null && ind.y2022 === null)
      return (
        <li key={ind.id} className="text-[0.95rem] text-ink-2" lang={xLang}>
          {x.indicators[ind.id]}
        </li>
      );
    return (
      <li key={ind.id}>
        <p className="text-[0.95rem]" lang={xLang}>
          <strong className="ui-text tabular-nums">{v === null ? y.noData : social(ind, v)}</strong> {x.indicators[ind.id]}
        </p>
        <div aria-hidden="true" className="relative mt-1.5 h-3 rounded-full bg-panel ring-1 ring-line" dir="ltr">
          <span
            className="absolute inset-y-0 left-0 rounded-full bg-short transition-[width] duration-500"
            style={{ width: `${v ?? 0}%` }}
          />
          {o !== null && <span className="absolute -inset-y-1 w-0.5 rounded-full bg-ink" style={{ left: `calc(${o}% - 1px)` }} />}
        </div>
        <p className="ui-text mt-1 text-[0.8rem] text-ink-2 tabular-nums" lang={xLang}>
          {other}: {o === null ? y.noData : social(ind, o)}
          {ind.laterStart ? ` · ${fmt(x.explore.hole.laterStart, { year: ind.laterStart })}` : ''}
        </p>
      </li>
    );
  };

  const ecoRow = (ind: Indicator) => {
    const v = valueIn(ind, year) ?? 0;
    const o = valueIn(ind, other);
    const zero = at(0);
    const end = at(v);
    return (
      <li key={ind.id}>
        <p className="text-[0.95rem]" lang={xLang}>
          <strong className={`ui-text tabular-nums ${v > 0 ? 'text-over' : 'text-dough-deep'}`}>{eco(v)}</strong> {x.indicators[ind.id]}
        </p>
        <div aria-hidden="true" className="relative mt-1.5 h-3 rounded-full bg-panel ring-1 ring-line" dir="ltr">
          <span
            className={`absolute inset-y-0 rounded-full transition-[left,width] duration-500 ${v > 0 ? 'bg-over-fill' : 'bg-dough'}`}
            style={{ left: `${Math.min(zero, end)}%`, width: `${Math.abs(end - zero)}%` }}
          />
          {o !== null && <span className="absolute -inset-y-1 w-0.5 rounded-full bg-ink-2" style={{ left: `calc(${at(o)}% - 1px)` }} />}
          <span className="absolute -inset-y-1.5 w-1 rounded-full bg-ink" style={{ left: `calc(${zero}% - 2px)` }} />
        </div>
        <p className="ui-text mt-1 text-[0.8rem] text-ink-2 tabular-nums" lang={xLang}>
          {other}: {o === null ? y.noData : eco(o)}
        </p>
      </li>
    );
  };

  const group = <K extends NeedId | CeilingId>(ids: K[], list: Indicator[], name: (id: K) => string, row: (i: Indicator) => ReactNode) =>
    ids.map((id) => (
      <li key={id}>
        <p className="ui-text text-[0.85rem] font-bold tracking-wide text-ink-2 uppercase">{name(id)}</p>
        <ul className="mt-2 space-y-3">{list.filter((i) => i.dim === id).map(row)}</ul>
      </li>
    ));

  const cell = (ind: Indicator, yr: DataYear) => {
    const v = valueIn(ind, yr);
    if (v === null) return <span lang={xLang}>{y.noData}</span>;
    return ind.kind === 'social' ? social(ind, v) : eco(v);
  };
  const tableGroup = <K extends NeedId | CeilingId>(ids: K[], list: Indicator[], name: (id: K) => string) =>
    ids.map((id) => [
      <tr key={id} className="bg-panel">
        <th scope="colgroup" colSpan={4} className="px-3 py-2 text-start font-bold">
          {name(id)}
        </th>
      </tr>,
      ...list
        .filter((i) => i.dim === id)
        .map((ind) => (
          <tr key={ind.id} className="border-t border-line align-top">
            <th scope="row" className="px-3 py-2 text-start font-normal" lang={xLang}>
              {x.indicators[ind.id]}
            </th>
            {([2000, 2022] as const).map((yr) => (
              <td key={yr} className={`px-3 py-2 text-end whitespace-nowrap tabular-nums ${yr === year ? 'font-bold' : ''}`}>
                {cell(ind, yr)}
                {yr === 2000 && ind.laterStart ? <span className="ms-1 text-[0.8rem] font-normal text-ink-2">({ind.laterStart})</span> : null}
              </td>
            ))}
            <td className="px-3 py-2" lang={xLang}>
              {y.trends[ind.trend]}
            </td>
          </tr>
        )),
    ]);

  return (
    <div>
      <p className="lead prose-width" lang={xLang}>
        {y.goal}
      </p>
      <p className="prose-width mt-3 text-ink-2" lang={xLang}>
        {y.lead}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <SegmentedControl
          label={y.yearLabel}
          value={String(year) as '2000' | '2022'}
          onChange={(v) => {
            setTouched(true);
            setYear(v === '2000' ? 2000 : 2022);
          }}
          options={[
            { value: '2000', label: '2000' },
            { value: '2022', label: '2022' },
          ]}
        />
        <ul className="ui-text space-y-1 text-[0.95rem] font-semibold" lang={xLang}>
          <li>
            {fmt(y.socialSummary, { better: count(SOCIAL, 'improving'), worse: count(SOCIAL, 'worsening'), total: SOCIAL.length })}
          </li>
          <li>{fmt(y.ecoSummary, { better: count(ECO, 'improving'), worse: count(ECO, 'worsening'), total: ECO.length })}</li>
        </ul>
      </div>
      <p className="sr-only" aria-live="polite" lang={xLang}>
        {touched ? live : ''}
      </p>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="lg:[@media(min-height:44rem)]:sticky lg:[@media(min-height:44rem)]:top-20">
          <WorldStage view="proof" className="aspect-square w-full overflow-hidden rounded-3xl bg-panel" />
          <p className="ui-text mt-3 text-center text-[2rem] font-extrabold tabular-nums" aria-hidden="true">
            {year}
          </p>
        </div>
        <div className="space-y-8">
          <div>
            <h3 className="h-card" lang={xLang}>
              {y.socialTitle}
            </h3>
            <ul className="mt-4 space-y-6">
              {group(NEED_ORDER, SOCIAL, (id) => d.needs[id].name, socialRow)}
            </ul>
          </div>
          <div>
            <h3 className="h-card" lang={xLang}>
              {y.ecoTitle}
            </h3>
            <ul className="mt-4 space-y-6">
              {group(CEILING_ORDER, ECO, (id) => d.ceilings[id].name, ecoRow)}
            </ul>
          </div>
          <p className="ui-text text-[0.88rem] text-ink-2" lang={xLang}>
            {fmt(y.marker, { year: other })} {y.ecoNote}
            {capped ? ` ${fmt(y.capNote, { cap: CAP })}` : ''}
          </p>
        </div>
      </div>

      <details className="mt-8 rounded-2xl bg-surface p-5 ring-1 ring-line">
        <summary className="ui-text cursor-pointer font-bold" lang={xLang}>
          {y.tableSummary}
        </summary>
        <div role="region" aria-labelledby={`${uid}-cap`} tabIndex={0} className="mt-4 overflow-x-auto">
          <table className="ui-text w-full min-w-[34rem] border-collapse text-[0.9rem]">
            <caption id={`${uid}-cap`} className="mb-3 text-start font-semibold" lang={xLang}>
              {y.tableCaption}
            </caption>
            <thead>
              <tr>
                <th scope="col" className="px-3 py-2 text-start" lang={xLang}>
                  {y.cols.indicator}
                </th>
                <th scope="col" className="px-3 py-2 text-end">
                  2000
                </th>
                <th scope="col" className="px-3 py-2 text-end">
                  2022
                </th>
                <th scope="col" className="px-3 py-2 text-start" lang={xLang}>
                  {y.cols.trend}
                </th>
              </tr>
            </thead>
            <tbody>
              {tableGroup(NEED_ORDER, SOCIAL, (id) => d.needs[id].name)}
              {tableGroup(CEILING_ORDER, ECO, (id) => d.ceilings[id].name)}
            </tbody>
          </table>
          <p className="ui-text mt-3 text-[0.85rem] text-ink-2" lang={xLang}>
            {y.ecoNote}
          </p>
        </div>
      </details>
    </div>
  );
}
