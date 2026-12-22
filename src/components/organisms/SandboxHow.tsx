import { Settings2 } from 'lucide-react';
import type { SandboxTexts } from '../../content/extra/types';
import type { Extra } from '../../content/extra/types';
import { CEILING_ORDER, NEED_ORDER } from '../../data/doughnut';
import { formatNumber } from '../../lib/format';
import { fmt } from '../../lib/format';
import {
  CAPITAL_FLIGHT,
  CLEAN_BUILD,
  FARMLAND,
  LEVERS,
  LEVER_DATA,
  OCEAN_FOLLOWS_CLIMATE,
  SCENARIOS,
  SCENARIO_DATA,
  SHOCKS,
  SHORTFALL_TARGET,
  STEP_EFFECT,
  STRAIN,
  TECH,
  UNMODELED_NEEDS,
} from '../../sim/sandbox';

/**
 * "How it works": every rule and every coefficient of the sandbox model,
 * read straight from the model module, so the page can never drift from it.
 * A native disclosure: it opens without JavaScript too.
 */
export function SandboxHow({ x, lang }: { x: Extra; lang: string }) {
  const s: SandboxTexts = x.sandbox;
  const h = s.how;
  const pct = (v: number, digits = 0) => `${formatNumber(v * 100, lang, digits)}%`;
  const pts = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${formatNumber(Math.abs(v) * 100, lang, 0)}`;
  const num = (v: number, digits = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${formatNumber(Math.abs(v), lang, digits)}`;
  const vars = {
    s1: pct(STEP_EFFECT[1]),
    s2: pct(STEP_EFFECT[2]),
    s3: pct(STEP_EFFECT[3]),
    s4: pct(STEP_EFFECT[4]),
    target: pct(SHORTFALL_TARGET),
    ocean: pct(OCEAN_FOLLOWS_CLIMATE),
    clean: pct(CLEAN_BUILD),
    flight: pct(CAPITAL_FLIGHT),
    farm3: formatNumber((FARMLAND * 100) / 2, lang, 1),
    farm4: formatNumber(FARMLAND * 100, lang, 0),
    strain: pct(STRAIN),
    strainPts: formatNumber(STRAIN * 10, lang, 0),
    absorb: pct(0.9),
  };
  const needName = (id: (typeof NEED_ORDER)[number]) => x.names.needs[id];
  const ceilName = (id: (typeof CEILING_ORDER)[number]) => x.names.ceilings[id];
  const th = 'border-b border-line px-3 py-2 text-start align-bottom font-semibold';
  const td = 'border-b border-line px-3 py-2 align-top';

  return (
    <details className="group rounded-3xl bg-surface ring-1 ring-line">
      <summary className="ui-text flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-3xl px-6 text-[1.1rem] font-bold [&::-webkit-details-marker]:hidden">
        <Settings2 aria-hidden="true" className="h-5 w-5 shrink-0" />
        {h.title}
        <span aria-hidden="true" className="ms-auto text-ink-2 transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="space-y-8 px-6 pb-8">
        <p className="prose-width">{h.intro}</p>

        <div className="grid gap-8 lg:grid-cols-2">
          <section aria-labelledby="how-rules">
            <h3 id="how-rules" className="ui-text text-[1.05rem] font-bold">
              {h.rulesTitle}
            </h3>
            <ol className="mt-3 list-decimal space-y-2 ps-6">
              {h.rules.map((r) => (
                <li key={r}>{fmt(r, vars)}</li>
              ))}
              <li>{fmt(h.tech, { effect: pct(TECH.effect - 1), cost: pct(1 - TECH.cost) })}</li>
            </ol>
          </section>
          <section aria-labelledby="how-limits">
            <h3 id="how-limits" className="ui-text text-[1.05rem] font-bold">
              {h.limitsTitle}
            </h3>
            <ul className="mt-3 list-disc space-y-2 ps-6">
              {h.limits.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="overflow-x-auto" tabIndex={0} role="region" aria-labelledby="how-levers">
          <table className="w-full min-w-[40rem] border-collapse text-[0.92rem]">
            <caption id="how-levers" className="ui-text mb-2 text-start text-[1.05rem] font-bold">
              {h.leversCaption}
            </caption>
            <thead>
              <tr>
                <th scope="col" className={th}>
                  {h.lever}
                </th>
                <th scope="col" className={th}>
                  {h.social}
                </th>
                <th scope="col" className={th}>
                  {h.eco}
                </th>
                <th scope="col" className={`${th} text-end`}>
                  {h.budget}
                </th>
              </tr>
            </thead>
            <tbody>
              {LEVERS.map((l) => {
                const d = LEVER_DATA[l];
                return (
                  <tr key={l}>
                    <th scope="row" className={`${td} text-start font-semibold`}>
                      {s.levers[l].name}
                    </th>
                    <td className={td}>
                      {Object.entries(d.social)
                        .map(([n, v]) => `${needName(n as (typeof NEED_ORDER)[number])} ${pct(v)}`)
                        .join('; ')}
                    </td>
                    <td className={td}>
                      {Object.entries(d.eco)
                        .map(([c, v]) => `${ceilName(c as (typeof CEILING_ORDER)[number])} ${pts(v)}`)
                        .join('; ')}
                    </td>
                    <td className={`${td} text-end tabular-nums`}>{num(d.budget)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto" tabIndex={0} role="region" aria-labelledby="how-scenarios">
          <table className="w-full min-w-[40rem] border-collapse text-[0.92rem]">
            <caption id="how-scenarios" className="ui-text mb-2 text-start text-[1.05rem] font-bold">
              {h.scenariosCaption}
            </caption>
            <thead>
              <tr>
                <th scope="col" className={th}>
                  {h.scenario}
                </th>
                {SCENARIOS.map((sc) => (
                  <th key={sc} scope="col" className={`${th} text-end`}>
                    {s.scenarios[sc].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="colgroup" colSpan={SCENARIOS.length + 1} className={`${td} bg-panel text-start font-semibold`}>
                  {s.table.foundation}
                </th>
              </tr>
              {NEED_ORDER.map((n) => (
                <tr key={n}>
                  <th scope="row" className={`${td} text-start font-normal`}>
                    {needName(n)}
                    {UNMODELED_NEEDS.includes(n) && <span className="text-ink-2"> ({s.table.notInGame})</span>}
                  </th>
                  {SCENARIOS.map((sc) => (
                    <td key={sc} className={`${td} text-end tabular-nums`}>
                      {pct(SCENARIO_DATA[sc].shortfall[n])}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="colgroup" colSpan={SCENARIOS.length + 1} className={`${td} bg-panel text-start font-semibold`}>
                  {s.table.ceiling}
                </th>
              </tr>
              {CEILING_ORDER.map((c) => (
                <tr key={c}>
                  <th scope="row" className={`${td} text-start font-normal`}>
                    {ceilName(c)}
                  </th>
                  {SCENARIOS.map((sc) => (
                    <td key={sc} className={`${td} text-end tabular-nums`}>
                      {pts(SCENARIO_DATA[sc].overshoot[c])}%
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="colgroup" colSpan={SCENARIOS.length + 1} className={`${td} bg-panel text-start font-semibold`}>
                  {h.startValues}
                </th>
              </tr>
              {(['budget', 'room', 'costScale', 'taxScale', 'reach'] as const).map((k) => (
                <tr key={k}>
                  <th scope="row" className={`${td} text-start font-normal`}>
                    {h.params[k]}
                  </th>
                  {SCENARIOS.map((sc) => (
                    <td key={sc} className={`${td} text-end tabular-nums`}>
                      {k === 'budget' ? num(SCENARIO_DATA[sc][k]) : k === 'room' ? formatNumber(SCENARIO_DATA[sc][k], lang, 1) : `×${formatNumber(SCENARIO_DATA[sc][k], lang, 1)}`}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto" tabIndex={0} role="region" aria-labelledby="how-events">
          <table className="w-full min-w-[40rem] border-collapse text-[0.92rem]">
            <caption id="how-events" className="ui-text mb-2 text-start text-[1.05rem] font-bold">
              {h.eventsCaption}
            </caption>
            <thead>
              <tr>
                <th scope="col" className={th}>
                  {h.event}
                </th>
                <th scope="col" className={th}>
                  {s.table.foundation}
                </th>
                <th scope="col" className={th}>
                  {h.eco}
                </th>
                <th scope="col" className={`${th} text-end`}>
                  {h.budget}
                </th>
                <th scope="col" className={th}>
                  {h.softenedBy}
                </th>
              </tr>
            </thead>
            <tbody>
              {(['drought', 'prices'] as const).map((e) => {
                const d = SHOCKS[e];
                return (
                  <tr key={e}>
                    <th scope="row" className={`${td} text-start font-semibold`}>
                      {s.events[e].name}
                    </th>
                    <td className={td}>
                      {Object.entries(d.social)
                        .map(([n, v]) => `${needName(n as (typeof NEED_ORDER)[number])} ${pts(v)}`)
                        .join('; ')}
                    </td>
                    <td className={td}>
                      {Object.entries(d.eco)
                        .map(([c, v]) => `${ceilName(c as (typeof CEILING_ORDER)[number])} ${pts(v)}`)
                        .join('; ') || '—'}
                    </td>
                    <td className={`${td} text-end tabular-nums`}>{num(d.budget)}</td>
                    <td className={td}>
                      {Object.entries(d.softenedBy)
                        .map(([l, v]) => `${s.levers[l as keyof typeof s.levers].name} ${pct(v)}`)
                        .join('; ')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </details>
  );
}
