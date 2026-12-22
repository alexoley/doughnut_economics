import { Check, Copy, ImageDown, Minus, Plus, RotateCcw, TriangleAlert } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '../components/atoms/Button';
import { Container } from '../components/atoms/Container';
import { TranslationNote, useExtra } from '../components/molecules/Extra';
import { NextPageLink } from '../components/molecules/NextPageLink';
import { SkepticAsks } from '../components/molecules/SkepticAsks';
import { PageHeader } from '../components/molecules/PageHeader';
import { SandboxHow } from '../components/organisms/SandboxHow';
import { overshootIntensity } from '../content/facts';
import type { Extra } from '../content/extra/types';
import { CEILING_ORDER, NEED_ORDER } from '../data/doughnut';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSettled } from '../hooks/useSettled';
import { useI18n } from '../i18n/I18nProvider';
import { fmt, formatNumber } from '../lib/format';
import {
  DEFAULT_LEVELS,
  EVENTS,
  LEVEL_MAX,
  LEVERS,
  SCENARIOS,
  SCENARIO_DATA,
  SHORTFALL_TARGET,
  UNMODELED_NEEDS,
  decodeState,
  encodeState,
  leverBudget,
  simulate,
  type EventId,
  type LeverId,
  type SandboxInput,
  type SandboxResult,
  type ScenarioId,
} from '../sim/sandbox';
import { CONDITION_2022, useWorld } from '../store/world';
import { WorldStage } from '../world/WorldStage';

const START: SandboxInput = { scenario: 'rich', levels: DEFAULT_LEVELS, event: 'none' };

/** "+0.5" / "−0.8" with a true minus sign. */
function signed(v: number, lang: string, digits = 1): string {
  const r = Math.round(v * 10 ** digits) / 10 ** digits;
  if (r === 0) return formatNumber(0, lang, digits);
  return `${r > 0 ? '+' : '−'}${formatNumber(Math.abs(r), lang, digits)}`;
}

function Lever({
  id,
  value,
  onChange,
  input,
  x,
  lang,
}: {
  id: LeverId;
  value: number;
  /** A new setting, or a step relative to the latest one. */
  onChange: (id: LeverId, v: number | ((prev: number) => number)) => void;
  input: SandboxInput;
  x: Extra;
  lang: string;
}) {
  const s = x.sandbox;
  const l = s.levers[id];
  const uid = useId();
  const budget = leverBudget(id, value, input.scenario, input.event);
  const step = (d: number) => onChange(id, (prev) => Math.min(LEVEL_MAX, Math.max(0, prev + d)));
  const btn =
    'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-panel text-ink hover:bg-ocean-soft aria-disabled:cursor-not-allowed aria-disabled:opacity-40';
  return (
    <div className="flex flex-col rounded-2xl bg-surface p-4 ring-1 ring-line">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={`${uid}-range`} className="ui-text text-[1rem] font-bold">
          {l.name}
        </label>
        <span aria-hidden="true" className={`ui-text text-[0.9rem] font-semibold ${value ? 'text-ocean' : 'text-ink-2'}`}>
          {s.settings[value]}
        </span>
      </div>
      <p id={`${uid}-does`} className="mt-1 text-[0.92rem] leading-snug text-ink-2">
        {l.does}
      </p>
      <div className="mt-3 flex items-center gap-2">
        <button type="button" className={btn} aria-disabled={value === 0} onClick={() => step(-1)} aria-label={fmt(s.weaker, { name: l.name })}>
          <Minus aria-hidden="true" className="h-5 w-5" />
        </button>
        <input
          id={`${uid}-range`}
          type="range"
          min={0}
          max={LEVEL_MAX}
          step={1}
          value={value}
          onChange={(e) => onChange(id, Number(e.target.value))}
          aria-valuetext={s.settings[value]}
          aria-describedby={`${uid}-does`}
          className="h-11 min-w-0 flex-1 cursor-pointer accent-[var(--c-ocean)]"
        />
        <button type="button" className={btn} aria-disabled={value === LEVEL_MAX} onClick={() => step(1)} aria-label={fmt(s.stronger, { name: l.name })}>
          <Plus aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
      <p className="mt-3 text-[0.88rem] leading-snug">
        <span className="ui-text font-semibold">{s.budgetLabel}:</span> <span className="tabular-nums">{signed(budget, lang)}</span>
      </p>
      <p className="mt-1 text-[0.88rem] leading-snug text-ink-2">
        <span className="ui-text font-semibold text-ink">{s.losersLabel}:</span> {l.losers}
      </p>
    </div>
  );
}

function StatusCard({ r, x, lang }: { r: SandboxResult; x: Extra; lang: string }) {
  const s = x.sandbox;
  const st = s.status;
  const hint = r.hint;
  let hintText = '';
  if (hint?.kind === 'budget') hintText = fmt(hint.lever === 'taxes' || !hint.lever ? st.hintBudgetTaxes : st.hintBudgetEase, { lever: s.levers[hint.lever ?? 'taxes'].name });
  else if (hint) {
    const dim = hint.kind === 'need' ? x.names.needs[hint.id] : x.names.ceilings[hint.id];
    hintText = hint.lever ? fmt(hint.kind === 'need' ? st.hintNeed : st.hintCeiling, { dim, lever: s.levers[hint.lever].name }) : fmt(st.hintNoLever, { dim });
  }
  const bar = (n: number, total: number, ok: boolean) => (
    <span aria-hidden="true" className="mt-1.5 flex h-1.5 gap-0.5">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-full flex-1 rounded-full ${i < n ? (ok ? 'bg-dough' : 'bg-dough-deep/70') : 'bg-line'}`} />
      ))}
    </span>
  );
  return (
    <div className="rounded-3xl bg-surface p-4 ring-1 ring-line sm:p-5">
      <h3 className="ui-text text-[0.88rem] font-semibold text-ink-2">{st.title}</h3>
      <p className={`ui-text mt-0.5 flex items-center gap-2 text-[1.35rem] leading-tight font-bold ${r.inside ? 'text-dough-deep' : ''}`}>
        {r.inside && <Check aria-hidden="true" className="h-6 w-6 shrink-0" />}
        {r.inside ? st.inside : st.outside}
      </p>
      <dl className="mt-3 grid grid-cols-3 gap-3 text-[0.9rem]">
        <div>
          <dt className="text-ink-2">{st.foundationShort}</dt>
          <dd className="ui-text font-bold tabular-nums">
            {fmt(st.count, { n: r.needsMet, total: r.needsTotal })}
            {bar(r.needsMet, r.needsTotal, r.needsMet === r.needsTotal)}
          </dd>
        </div>
        <div>
          <dt className="text-ink-2">{st.ceilingShort}</dt>
          <dd className="ui-text font-bold tabular-nums">
            {fmt(st.count, { n: r.ceilingsKept, total: r.ceilingsTotal })}
            {bar(r.ceilingsKept, r.ceilingsTotal, r.ceilingsKept === r.ceilingsTotal)}
          </dd>
        </div>
        <div>
          <dt className="text-ink-2">{s.budgetLabel}</dt>
          <dd className={`ui-text font-bold tabular-nums ${r.budgetOk ? '' : 'text-over'}`}>
            {fmt(st.budget, { value: signed(r.budget, lang) })}
            <span className="block text-[0.8rem] font-normal text-ink-2">{fmt(st.room, { room: formatNumber(r.room, lang, 1) })}</span>
          </dd>
        </div>
      </dl>
      {!r.budgetOk && (
        <p className="mt-2 flex items-start gap-1.5 text-[0.9rem] font-semibold text-over">
          <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          {fmt(st.overRoom, { over: formatNumber(r.overflow, lang, 1) })}
        </p>
      )}
      {(hintText || r.inside) && <p className="mt-3 rounded-2xl bg-panel p-3 text-[0.92rem] leading-snug">{r.inside ? st.insideNote : hintText}</p>}
      <p className="mt-3 text-[0.8rem] leading-snug text-ink-2">
        {st.foundationLabel}. {st.ceilingLabel}. {st.notModeled}
      </p>
    </div>
  );
}

export default function SandboxPage() {
  usePageMeta('sandbox');
  const { t } = useI18n();
  const { x, xLang } = useExtra();
  const lang = xLang ?? t.meta.htmlLang;
  const s = x.sandbox;
  const [input, setInput] = useState<SandboxInput>(START);
  const [params, setParams] = useSearchParams();
  const [touched, setTouched] = useState(false);
  const [notice, setNotice] = useState('');
  const uid = useId();

  // The prerendered page shows the starting point; a shared link is read after hydration.
  useEffect(() => {
    if (params.toString()) setInput(decodeState(params.toString()));
    // Read once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = useCallback((next: (prev: SandboxInput) => SandboxInput) => {
    setTouched(true);
    setNotice('');
    setInput(next);
  }, []);

  // After the first change, the address always describes this world, so it can be shared.
  useEffect(() => {
    if (!touched) return;
    const next = encodeState(input);
    if (next !== params.toString()) setParams(next, { replace: true, preventScrollReset: true });
    // Only the world's own changes write the address.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, touched]);
  const setLever = useCallback(
    (id: LeverId, v: number | ((prev: number) => number)) =>
      update((p) => ({ ...p, levels: { ...p.levels, [id]: typeof v === 'function' ? v(p.levels[id]) : v } })),
    [update],
  );

  const r = useMemo(() => simulate(input), [input]);
  const start = useMemo(() => simulate({ ...input, levels: DEFAULT_LEVELS, event: 'none' }), [input]);

  // The world shows this sandbox while the page is open.
  useEffect(() => {
    useWorld.getState().setCondition({ shortfall: r.shortfall, overshoot: r.overshoot });
  }, [r]);
  useEffect(() => () => useWorld.getState().setCondition(CONDITION_2022), []);
  const wasInside = useRef(false);
  useEffect(() => {
    if (r.inside && !wasInside.current && touched) useWorld.getState().cheer();
    wasInside.current = r.inside;
  }, [r.inside, touched]);

  const settledLive = useSettled(
    fmt(s.status.live, {
      state: r.inside ? s.status.inside : s.status.outside,
      n: r.needsMet,
      total: r.needsTotal,
      c: r.ceilingsKept,
      ctotal: r.ceilingsTotal,
      budget: signed(r.budget, lang),
    }),
  );

  const reset = () => {
    update((p) => ({ ...p, levels: DEFAULT_LEVELS, event: 'none' }));
    setNotice(s.actions.resetDone);
  };

  const share = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setNotice(s.actions.shared);
    } catch {
      setNotice(s.actions.shareFailed);
    }
  };

  const savePng = async () => {
    const { drawSandboxImage, downloadCanvas } = await import('../sim/sandboxImage');
    const canvas = drawSandboxImage(
      {
        title: `${t.meta.siteName} — ${s.title}`,
        label: s.label,
        scenario: s.scenarios[input.scenario].name,
        event: s.events[input.event].name,
        state: r.inside ? s.status.inside : s.status.outside,
        inside: r.inside,
        lines: [
          `${s.status.foundationLabel}: ${fmt(s.status.count, { n: r.needsMet, total: r.needsTotal })}`,
          `${s.status.ceilingLabel}: ${fmt(s.status.count, { n: r.ceilingsKept, total: r.ceilingsTotal })}`,
          `${s.status.budgetLabel}: ${signed(r.budget, lang)} (${fmt(s.status.room, { room: formatNumber(r.room, lang, 1) })})`,
        ],
        levers: LEVERS.map((l) => [s.levers[l].name, s.settings[input.levels[l]]]),
        legendHole: s.table.foundation,
        legendCeiling: s.table.ceiling,
        url: window.location.href,
        shortfall: NEED_ORDER.map((n) => r.shortfall[n]),
        overshoot: CEILING_ORDER.map((c) => overshootIntensity(r.overshoot[c])),
        fontFamily: getComputedStyle(document.body).fontFamily,
      },
      2,
    );
    const ok = canvas ? await downloadCanvas(canvas, s.actions.pngFile) : false;
    setNotice(ok ? s.actions.pngSaved : s.actions.shareFailed);
  };

  const pct = (v: number) => `${formatNumber(v * 100, lang, 0)}%`;
  const over = (v: number) => fmt(v > 0 ? s.table.beyond : s.table.inside, { v: formatNumber(Math.abs(v) * 100, lang, 0) });

  return (
    <>
      <PageHeader title={t.pageTitles.sandbox} lead={t.pageDescriptions.sandbox} summary={[t.pageDescriptions.sandbox]} />

      <section aria-labelledby="game-title" className="pt-10 pb-16" lang={xLang}>
        <Container>
          <TranslationNote className="mb-4" />
          <h2 id="game-title" className="sr-only">
            {s.title}
          </h2>
          <p className="lead prose-width">{s.goal}</p>
          <p className="ui-text mt-4 inline-flex items-center gap-2 rounded-full bg-sandpanel px-4 py-2 text-[0.92rem] font-bold ring-1 ring-short-fill">
            <TriangleAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
            {s.label}
          </p>
          <div className="prose-width mt-4 space-y-3 text-ink-2">
            {s.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <noscript>
            <p className="prose-width mt-4 rounded-2xl bg-panel p-4 font-semibold">{s.noscript}</p>
          </noscript>

          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="space-y-4 lg:[@media(min-height:44rem)]:sticky lg:[@media(min-height:44rem)]:top-20">
              <WorldStage view="sandbox" className="aspect-[4/3] w-full overflow-hidden rounded-3xl bg-panel lg:aspect-[16/10]" />
              <StatusCard r={r} x={x} lang={lang} />
              <p className="sr-only" aria-live="polite">
                {touched ? settledLive : ''}
              </p>
            </div>

            <div className="space-y-8">
              <fieldset>
                <legend className="ui-text text-[1.1rem] font-bold">{s.scenarioLabel}</legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {SCENARIOS.map((sc: ScenarioId) => (
                    <label
                      key={sc}
                      className="flex cursor-pointer flex-col rounded-2xl bg-surface p-4 ring-1 ring-line ring-inset has-[:checked]:ring-2 has-[:checked]:ring-ocean has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ocean"
                    >
                      <span className="flex items-center gap-2">
                        <input type="radio" name={`${uid}-scenario`} value={sc} checked={input.scenario === sc} onChange={() => update((p) => ({ ...p, scenario: sc }))} className="h-5 w-5 accent-[var(--c-ocean)]" />
                        <span className="ui-text font-bold">{s.scenarios[sc].name}</span>
                      </span>
                      <span className="mt-1.5 text-[0.9rem] leading-snug text-ink-2">{s.scenarios[sc].text}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="ui-text text-[1.1rem] font-bold">{s.leversTitle}</legend>
                <p className="mt-1 text-[0.92rem] text-ink-2">{s.leversHint}</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {LEVERS.map((l) => (
                    <Lever key={l} id={l} value={input.levels[l]} onChange={setLever} input={input} x={x} lang={lang} />
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="ui-text text-[1.1rem] font-bold">{s.eventLabel}</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {EVENTS.map((e: EventId) => (
                    <label
                      key={e}
                      className="ui-text inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-surface px-4 text-[0.92rem] font-semibold ring-1 ring-line ring-inset has-[:checked]:bg-ink has-[:checked]:text-bg has-[:checked]:ring-ink has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ocean"
                    >
                      <input type="radio" name={`${uid}-event`} value={e} checked={input.event === e} onChange={() => update((p) => ({ ...p, event: e }))} className="sr-only" />
                      {s.events[e].name}
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-[0.92rem] text-ink-2">{s.events[input.event].text}</p>
              </fieldset>

              <div>
                <div className="flex flex-wrap gap-3">
                  <Button onClick={reset}>
                    <RotateCcw aria-hidden="true" className="h-4 w-4" />
                    {s.actions.reset}
                  </Button>
                  <Button onClick={share}>
                    <Copy aria-hidden="true" className="h-4 w-4" />
                    {s.actions.share}
                  </Button>
                  <Button onClick={savePng}>
                    <ImageDown aria-hidden="true" className="h-4 w-4" />
                    {s.actions.png}
                  </Button>
                </div>
                <p aria-live="polite" className="mt-2 min-h-6 text-[0.92rem] font-semibold">
                  {notice}
                </p>
              </div>
            </div>
          </div>

          <section aria-labelledby="price-title" className="mt-12 rounded-3xl bg-sandpanel p-6 sm:p-8">
            <h3 id="price-title" className="ui-text text-[1.25rem] font-bold">
              {s.price.title}
            </h3>
            {r.levers.length === 0 && r.consequences.length === 0 ? (
              <p className="mt-2">{s.price.none}</p>
            ) : (
              <>
                <p className="mt-2">{s.price.lead}</p>
                <ul className="mt-3 space-y-2">
                  {r.consequences.map((c) => (
                    <li key={c} className="flex gap-2">
                      <TriangleAlert aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-short" />
                      <span>{s.price.consequences[c]}</span>
                    </li>
                  ))}
                  {r.levers.map((l) => (
                    <li key={l} className="flex gap-2">
                      <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
                      <span>
                        <span className="ui-text font-bold">
                          {s.levers[l].name} ({s.settings[input.levels[l]].toLowerCase()}):
                        </span>{' '}
                        {s.levers[l].losers}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <details className="group mt-8 rounded-3xl bg-surface ring-1 ring-line">
            <summary className="ui-text flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-3xl px-6 text-[1.05rem] font-bold [&::-webkit-details-marker]:hidden">
              {s.table.summary}
              <span aria-hidden="true" className="ms-auto text-ink-2 transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="overflow-x-auto px-6 pb-6" tabIndex={0} role="region" aria-labelledby={`${uid}-caption`}>
              <table className="w-full min-w-[34rem] border-collapse text-[0.92rem]">
                <caption id={`${uid}-caption`} className="mb-2 text-start text-ink-2">
                  {s.table.caption} — {s.scenarios[input.scenario].name}, {s.events[input.event].name}
                </caption>
                <thead>
                  <tr>
                    {[s.table.dimension, s.table.start, s.table.now, s.table.status].map((h, i) => (
                      <th key={h} scope="col" className={`border-b border-line px-3 py-2 font-semibold ${i ? 'text-end' : 'text-start'}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="colgroup" colSpan={4} className="border-b border-line bg-panel px-3 py-2 text-start font-semibold">
                      {s.table.foundation}
                    </th>
                  </tr>
                  {NEED_ORDER.map((n) => {
                    const off = UNMODELED_NEEDS.includes(n);
                    const ok = r.shortfall[n] <= SHORTFALL_TARGET;
                    return (
                      <tr key={n}>
                        <th scope="row" className="border-b border-line px-3 py-2 text-start font-normal">
                          {x.names.needs[n]}
                        </th>
                        <td className="border-b border-line px-3 py-2 text-end tabular-nums">{pct(start.shortfall[n])}</td>
                        <td className="border-b border-line px-3 py-2 text-end tabular-nums">{pct(r.shortfall[n])}</td>
                        <td className={`border-b border-line px-3 py-2 text-end ${off ? 'text-ink-2' : ok ? 'text-dough-deep' : 'font-semibold text-short'}`}>
                          {off ? s.table.notInGame : ok ? s.table.met : s.table.notMet}
                        </td>
                      </tr>
                    );
                  })}
                  <tr>
                    <th scope="colgroup" colSpan={4} className="border-b border-line bg-panel px-3 py-2 text-start font-semibold">
                      {s.table.ceiling}
                    </th>
                  </tr>
                  {CEILING_ORDER.map((c) => {
                    const ok = r.overshoot[c] <= 0;
                    return (
                      <tr key={c}>
                        <th scope="row" className="border-b border-line px-3 py-2 text-start font-normal">
                          {x.names.ceilings[c]}
                        </th>
                        <td className="border-b border-line px-3 py-2 text-end tabular-nums">{over(SCENARIO_DATA[input.scenario].overshoot[c])}</td>
                        <td className="border-b border-line px-3 py-2 text-end tabular-nums">{over(r.overshoot[c])}</td>
                        <td className={`border-b border-line px-3 py-2 text-end ${ok ? 'text-dough-deep' : 'font-semibold text-over'}`}>{ok ? s.table.kept : s.table.broken}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </details>

          <div className="mt-8">
            <SandboxHow x={x} lang={lang} />
          </div>
        </Container>
      </section>

      <SkepticAsks ids={['rich', 'utopia']} />
      <NextPageLink current="sandbox" />
    </>
  );
}
