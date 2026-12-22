import {
  ArrowLeft,
  ArrowRight,
  Cloud,
  Croissant,
  Factory,
  FlaskConical,
  Minus,
  Pickaxe,
  Plus,
  RotateCcw,
  Shirt,
  Ship,
  Smartphone,
  Sprout,
  Truck,
  Wheat,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { Button } from '../components/atoms/Button';
import { Container } from '../components/atoms/Container';
import { TranslationNote, useExtra } from '../components/molecules/Extra';
import { NextPageLink } from '../components/molecules/NextPageLink';
import { FindSpot } from '../components/molecules/FindSpot';
import { SkepticAsks } from '../components/molecules/SkepticAsks';
import { PageHeader } from '../components/molecules/PageHeader';
import { Section } from '../components/molecules/Section';
import { SegmentedControl } from '../components/molecules/SegmentedControl';
import { SourcesToggle } from '../components/molecules/SourcesToggle';
import type { CountTexts } from '../content/extra/types';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSettled } from '../hooks/useSettled';
import { useI18n } from '../i18n/I18nProvider';
import { fmt, formatNumber } from '../lib/format';
import type { Matrix } from '../lib/leontief';
import {
  CLEAN_OPTIONS,
  DEMAND_MAX,
  DEMAND_STEP,
  SECTORS,
  THINGS,
  THING_MODELS,
  intensity,
  solve,
  type SectorId,
  type Solution,
  type ThingId,
} from '../sim/things';
import { useWorld } from '../store/world';
import type { ShapeId } from '../world/shapes';
import { WorldStage } from '../world/WorldStage';

type Link = SectorId | 'emissions';
type Level = 'clear' | 'hood';
const LINKS: Link[] = ['materials', 'energy', 'making', 'transport', 'emissions'];

const THING_ICON: Record<ThingId, LucideIcon> = { shirt: Shirt, phone: Smartphone, bread: Croissant };
const THING_SHAPE: Record<ThingId, ShapeId> = { shirt: 'shirt', phone: 'phone', bread: 'bread' };
const LINK_ICON: Record<ThingId, Record<Link, LucideIcon>> = {
  shirt: { materials: Sprout, energy: Zap, making: Factory, transport: Ship, emissions: Cloud },
  phone: { materials: Pickaxe, energy: Zap, making: Factory, transport: Ship, emissions: Cloud },
  bread: { materials: Wheat, energy: Zap, making: Factory, transport: Truck, emissions: Cloud },
};
/** The particles in the 3D world gather into each link of the chain in turn. */
const LINK_SHAPE: Record<ThingId, Record<Link, ShapeId>> = {
  shirt: { materials: 'sprout', energy: 'bolt', making: 'factory', transport: 'ship', emissions: 'cloud' },
  phone: { materials: 'rock', energy: 'bolt', making: 'factory', transport: 'ship', emissions: 'cloud' },
  bread: { materials: 'wheat', energy: 'bolt', making: 'factory', transport: 'truck', emissions: 'cloud' },
};

const SOURCES = ['leontiefNobel', 'eeioa', 'exiobase', 'mrioDifferences'] as const;

function show(shape: ShapeId) {
  useWorld.getState().showFigure(shape);
}

/* ------------------------------------------------------------------ plain words */

function Chain({
  c,
  thing,
  one,
  step,
  onStep,
  lang,
  cleanChoice,
}: {
  c: CountTexts;
  thing: ThingId;
  one: Solution;
  step: number;
  onStep: (i: number) => void;
  lang: string;
  cleanChoice: ReactNode;
}) {
  const n2 = (v: number) => formatNumber(v, lang, 2);
  const link = LINKS[step];
  const linkName = (l: Link) => (l === 'emissions' ? c.chain.emissions : c.sectors[l]);
  const value = (l: Link) => (l === 'emissions' ? one.totalEmissions : one.output[SECTORS.indexOf(l)]);
  const maxWork = Math.max(...one.output);
  const Icon = LINK_ICON[thing][link];
  const last = LINKS.length - 1;
  const titleId = useId();

  return (
    <div className="rounded-3xl bg-surface p-5 ring-1 ring-line sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id={titleId} className="h-card">
          {fmt(c.chain.title, { thing: c.things[thing].one })}
        </h3>
        <span className="ui-text rounded-full bg-sandpanel px-3 py-1 text-[0.82rem] font-bold ring-1 ring-short-fill">{c.simplified}</span>
      </div>

      <ol aria-labelledby={titleId} className="mt-5 grid grid-cols-5 gap-1.5 sm:gap-2">
        {LINKS.map((l, i) => {
          const LinkIcon = LINK_ICON[thing][l];
          const v = value(l);
          const current = i === step;
          return (
            <li key={l} className="min-w-0">
              <button
                type="button"
                aria-current={current ? 'step' : undefined}
                onClick={() => onStep(i)}
                className={`ui-text flex min-h-[4.75rem] w-full flex-col items-center justify-start gap-1 rounded-2xl px-1 py-2 text-center transition-colors ${
                  current ? 'bg-ocean text-white dark:text-[#0b1a2a]' : 'bg-panel text-ink hover:bg-ocean-soft'
                }`}
              >
                <LinkIcon aria-hidden="true" className="h-5 w-5 shrink-0" />
                <span className="sr-only text-[0.78rem] leading-tight font-semibold break-words hyphens-auto sm:not-sr-only">{linkName(l)}</span>
                <span className="text-[0.82rem] font-bold tabular-nums">{n2(v)}</span>
                {l !== 'emissions' && (
                  <span aria-hidden="true" className="mt-auto block h-1.5 w-full max-w-12 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
                    <span className="block h-full rounded-full bg-dough-deep" style={{ width: `${(v / maxWork) * 100}%` }} />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>

      <div aria-live="polite" aria-atomic="true" className="mt-5 rounded-2xl bg-panel p-5">
        <p className="ui-text text-[0.85rem] font-semibold text-ink-2">{fmt(c.chain.stepOf, { n: step + 1, total: LINKS.length })}</p>
        <h4 className="ui-text mt-1 flex items-center gap-2 text-[1.15rem] font-bold">
          <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-dough-deep" />
          {link === 'emissions' ? c.chain.emissions : `${c.sectors[link]}: ${c.sectorFor[thing][link]}`}
        </h4>
        <p className="mt-2">{c.chain.steps[thing][link]}</p>
        <p className="ui-text mt-3 font-bold">
          {link === 'emissions' ? fmt(c.chain.emitted, { value: n2(one.totalEmissions) }) : fmt(c.chain.work, { value: n2(value(link)) })}
        </p>
        {link === 'emissions' && (
          <ul className="ui-text mt-3 grid gap-1.5 text-[0.92rem] sm:grid-cols-2">
            {SECTORS.map((sec, i) => (
              <li key={sec} className="flex items-center gap-2">
                <span aria-hidden="true" className="block h-2 rounded-full bg-over" style={{ width: `${Math.max(4, (one.emissions[i] / one.totalEmissions) * 120)}px` }} />
                <span>
                  {c.sectors[sec]}: <span className="font-bold tabular-nums">{n2(one.emissions[i])}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 flex flex-wrap justify-between gap-3">
        <Button aria-disabled={step === 0} onClick={() => step > 0 && onStep(step - 1)} className="aria-disabled:opacity-50">
          <ArrowLeft aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
          {c.chain.back}
        </Button>
        <Button variant="primary" aria-disabled={step === last} onClick={() => step < last && onStep(step + 1)} className="aria-disabled:opacity-50">
          {c.chain.next}
          <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
        </Button>
      </div>

      <div className="mt-6">{cleanChoice}</div>

      <p className="mt-5 rounded-2xl bg-ocean-soft p-5 font-semibold">
        {fmt(c.chain.result, { thing: c.things[thing].one, total: n2(one.totalOutput), emissions: n2(one.totalEmissions) })}
      </p>
      <p className="mt-4 text-ink-2">{c.chain.whyMore}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ under the hood */

function MatrixTable({ caption, m, c, lang, note }: { caption: string; m: Matrix; c: CountTexts; lang: string; note?: string }) {
  const id = useId();
  const max = Math.max(...m.flat());
  return (
    <figure>
      <div role="region" aria-labelledby={id} tabIndex={0} className="overflow-x-auto rounded-2xl ring-1 ring-line">
        <table className="ui-text w-full min-w-[30rem] border-collapse text-[0.92rem]">
          <caption id={id} className="bg-panel px-4 py-3 text-start font-bold">
            {caption}
          </caption>
          <thead>
            <tr>
              <td className="px-3 py-2 text-[0.8rem] text-ink-2">
                {c.hood.seller} {c.hood.buyer}
              </td>
              {SECTORS.map((s) => (
                <th key={s} scope="col" className="px-3 py-2 text-end font-semibold">
                  {c.sectors[s]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {m.map((row, i) => (
              <tr key={SECTORS[i]} className="border-t border-line">
                <th scope="row" className="px-3 py-2 text-start font-semibold">
                  {c.sectors[SECTORS[i]]}
                </th>
                {row.map((v, j) => (
                  <td
                    key={SECTORS[j]}
                    className="px-3 py-2 text-end tabular-nums"
                    style={{ backgroundColor: `color-mix(in oklab, var(--c-ocean) ${Math.round((v / max) * 26)}%, transparent)` }}
                  >
                    {formatNumber(v, lang, 2)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <figcaption className="mt-2 text-[0.95rem] text-ink-2">{note}</figcaption>}
    </figure>
  );
}

function Hood({
  c,
  thing,
  demand,
  onDemand,
  sol,
  clean,
  lang,
  cleanChoice,
}: {
  c: CountTexts;
  thing: ThingId;
  demand: number[];
  onDemand: (i: number, delta: number) => void;
  sol: Solution;
  clean: number;
  lang: string;
  cleanChoice: ReactNode;
}) {
  const n2 = (v: number) => formatNumber(v, lang, 2);
  const e = intensity(THING_MODELS[thing], clean);
  const xId = useId();
  return (
    <div className="space-y-8 rounded-3xl bg-surface p-5 ring-1 ring-line sm:p-7">
      <div className="space-y-3">
        {c.hood.intro.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <ul className="space-y-2 rounded-2xl bg-panel p-5">
        {c.hood.symbols.map((s) => {
          // "y — final demand…": the symbol in bold, its meaning after the dash.
          const cut = s.indexOf(' — ');
          return (
            <li key={s} className="ps-1">
              {cut > 0 ? (
                <>
                  <b className="font-bold whitespace-nowrap">{s.slice(0, cut)}</b>
                  {s.slice(cut)}
                </>
              ) : (
                s
              )}
            </li>
          );
        })}
      </ul>

      <MatrixTable caption={c.hood.aCaption} m={THING_MODELS[thing].a} c={c} lang={lang} />
      <MatrixTable caption={c.hood.lCaption} m={sol.leontief} c={c} lang={lang} note={c.hood.lNote} />

      <fieldset>
        <legend className="ui-text text-[1.1rem] font-bold">{c.hood.demandTitle}</legend>
        <p className="mt-1 text-[0.95rem] text-ink-2">{c.hood.demandNote}</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {SECTORS.map((s, i) => (
            <li key={s} className="ui-text flex items-center justify-between gap-2 rounded-2xl bg-panel py-1.5 ps-4 pe-1.5">
              <span className="font-semibold">{c.sectors[s]}</span>
              <span className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label={fmt(c.hood.less, { name: c.sectors[s] })}
                  aria-disabled={demand[i] <= 0}
                  onClick={() => onDemand(i, -DEMAND_STEP)}
                  className="grid h-11 w-11 place-items-center rounded-full bg-surface ring-1 ring-line ring-inset hover:ring-ink-2 aria-disabled:opacity-40"
                >
                  <Minus aria-hidden="true" className="h-4 w-4" />
                </button>
                <output className="w-12 text-center font-bold tabular-nums">{formatNumber(demand[i], lang, 1)}</output>
                <button
                  type="button"
                  aria-label={fmt(c.hood.more, { name: c.sectors[s] })}
                  aria-disabled={demand[i] >= DEMAND_MAX}
                  onClick={() => onDemand(i, DEMAND_STEP)}
                  className="grid h-11 w-11 place-items-center rounded-full bg-surface ring-1 ring-line ring-inset hover:ring-ink-2 aria-disabled:opacity-40"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      </fieldset>

      {cleanChoice}

      <div role="region" aria-labelledby={xId} tabIndex={0} className="overflow-x-auto rounded-2xl ring-1 ring-line">
        <table className="ui-text w-full min-w-[30rem] border-collapse text-[0.92rem]">
          <caption id={xId} className="bg-panel px-4 py-3 text-start font-bold">
            {c.hood.xCaption}
          </caption>
          <thead>
            <tr>
              <th scope="col" className="px-3 py-2 text-start">
                {c.hood.sector}
              </th>
              <th scope="col" className="px-3 py-2 text-end">
                {c.hood.demand}
              </th>
              <th scope="col" className="px-3 py-2 text-end">
                {c.hood.output}
              </th>
              <th scope="col" className="px-3 py-2 text-end">
                {c.hood.intensity}
              </th>
              <th scope="col" className="px-3 py-2 text-end">
                {c.hood.emissions}
              </th>
            </tr>
          </thead>
          <tbody>
            {SECTORS.map((s, i) => (
              <tr key={s} className="border-t border-line">
                <th scope="row" className="px-3 py-2 text-start font-semibold">
                  {c.sectors[s]}
                </th>
                <td className="px-3 py-2 text-end tabular-nums">{formatNumber(demand[i], lang, 1)}</td>
                <td className="px-3 py-2 text-end font-bold tabular-nums">{n2(sol.output[i])}</td>
                <td className="px-3 py-2 text-end tabular-nums">{n2(e[i])}</td>
                <td className="px-3 py-2 text-end tabular-nums">{n2(sol.emissions[i])}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-ink">
              <th scope="row" className="px-3 py-2 text-start">
                {c.hood.total}
              </th>
              <td className="px-3 py-2 text-end tabular-nums">{formatNumber(demand.reduce((a, b) => a + b, 0), lang, 1)}</td>
              <td className="px-3 py-2 text-end font-bold tabular-nums">{n2(sol.totalOutput)}</td>
              <td className="px-3 py-2" />
              <td className="px-3 py-2 text-end font-bold tabular-nums">{n2(sol.totalEmissions)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ page */

export default function CountPage() {
  usePageMeta('count');
  const { t } = useI18n();
  const { x, xLang } = useExtra();
  const lang = xLang ?? t.meta.htmlLang;
  const c = x.count;
  const uid = useId();

  const [thing, setThing] = useState<ThingId>('shirt');
  const [level, setLevel] = useState<Level>('clear');
  const [clean, setClean] = useState(0);
  const [step, setStep] = useState(0);
  const [demand, setDemand] = useState<number[]>(THING_MODELS.shirt.demand);
  const [touched, setTouched] = useState(false);

  const model = THING_MODELS[thing];
  const cleanShare = CLEAN_OPTIONS[clean];
  const one = useMemo(() => solve(model, model.demand, cleanShare), [model, cleanShare]);
  const custom = useMemo(() => solve(model, demand, cleanShare), [model, demand, cleanShare]);

  const n2 = (v: number) => formatNumber(v, lang, 2);
  const live = useSettled(
    level === 'clear'
      ? fmt(c.live, { thing: c.things[thing].one, total: n2(one.totalOutput), emissions: n2(one.totalEmissions) })
      : fmt(c.hood.live, { total: n2(custom.totalOutput), emissions: n2(custom.totalEmissions) }),
  );

  const pickThing = (next: ThingId) => {
    setTouched(true);
    setThing(next);
    setStep(0);
    setDemand(THING_MODELS[next].demand);
    show(THING_SHAPE[next]);
  };
  const goStep = (i: number) => {
    setStep(i);
    show(LINK_SHAPE[thing][LINKS[i]]);
  };
  const changeDemand = (i: number, delta: number) => {
    setTouched(true);
    setDemand((d) => d.map((v, j) => (j === i ? Math.min(DEMAND_MAX, Math.max(0, Math.round((v + delta) * 2) / 2)) : v)));
  };
  const reset = () => {
    setThing('shirt');
    setStep(0);
    setClean(0);
    setDemand(THING_MODELS.shirt.demand);
    show(THING_SHAPE.shirt);
  };

  const cleanChoice = (
    <fieldset className="rounded-2xl bg-panel p-5">
      <legend className="sr-only">{c.clean.label}</legend>
      <p aria-hidden="true" className="ui-text font-bold">
        {c.clean.label}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {c.clean.options.map((label, i) => (
          <label
            key={label}
            className="ui-text flex min-h-11 cursor-pointer items-center rounded-full bg-surface px-4 py-2 text-[0.92rem] font-semibold ring-1 ring-line ring-inset has-[:checked]:ring-2 has-[:checked]:ring-ocean has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ocean"
          >
            <input
              type="radio"
              name={`${uid}-clean`}
              checked={clean === i}
              onChange={() => {
                setTouched(true);
                setClean(i);
              }}
              className="me-2 h-4 w-4 accent-[var(--c-ocean)]"
            />
            {label}
          </label>
        ))}
      </div>
      <p className="mt-2 text-[0.95rem] text-ink-2">{c.clean.note}</p>
    </fieldset>
  );

  return (
    <>
      <PageHeader title={t.pageTitles.count} lead={t.pageDescriptions.count} summary={[t.pageDescriptions.count]} />

      <section aria-labelledby="count-title" className="pt-10 pb-16" lang={xLang}>
        <Container>
          <TranslationNote className="mb-4" />
          <h2 id="count-title" className="sr-only">
            {t.pageTitles.count}
          </h2>
          <p className="lead prose-width">{c.goal}</p>
          <p className="ui-text mt-4 inline-flex items-center gap-2 rounded-full bg-sandpanel px-4 py-2 text-[0.92rem] font-bold ring-1 ring-short-fill">
            <FlaskConical aria-hidden="true" className="h-4 w-4 shrink-0" />
            {c.teaching}
          </p>
          <noscript>
            <p className="prose-width mt-4 rounded-2xl bg-panel p-4 font-semibold">{c.noscript}</p>
          </noscript>

          <div className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-5">
            <fieldset>
              <legend className="ui-text text-[1.05rem] font-bold">{c.thingLabel}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {THINGS.map((th) => {
                  const ThingIcon = THING_ICON[th];
                  return (
                    <label
                      key={th}
                      className="ui-text flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-surface px-4 py-2 font-semibold ring-1 ring-line ring-inset has-[:checked]:bg-ocean has-[:checked]:text-white has-[:checked]:ring-ocean has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ocean dark:has-[:checked]:text-[#0b1a2a]"
                    >
                      <input type="radio" name={`${uid}-thing`} value={th} checked={thing === th} onChange={() => pickThing(th)} className="sr-only" />
                      <ThingIcon aria-hidden="true" className="h-5 w-5 shrink-0" />
                      {c.things[th].name}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div>
              <p className="ui-text mb-2 text-[1.05rem] font-bold" aria-hidden="true">
                {c.levelLabel}
              </p>
              <SegmentedControl<Level>
                label={c.levelLabel}
                value={level}
                onChange={setLevel}
                options={[
                  { value: 'clear', label: c.levels.clear },
                  { value: 'hood', label: c.levels.hood },
                ]}
              />
            </div>
          </div>

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <div className="lg:[@media(min-height:44rem)]:sticky lg:[@media(min-height:44rem)]:top-20">
              <WorldStage view="count" className="aspect-[4/3] w-full overflow-hidden rounded-3xl bg-panel" />
            </div>

            <div className="space-y-5">
              {level === 'clear' ? (
                <Chain c={c} thing={thing} one={one} step={step} onStep={goStep} lang={lang} cleanChoice={cleanChoice} />
              ) : (
                <Hood c={c} thing={thing} demand={demand} onDemand={changeDemand} sol={custom} clean={cleanShare} lang={lang} cleanChoice={cleanChoice} />
              )}
              <Button onClick={reset}>
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
                {c.reset}
              </Button>
              <p className="sr-only" aria-live="polite">
                {touched ? live : ''}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Section id="real-models" title={c.hood.mrioTitle} tone="panel" lang={xLang}>
        <ul className="prose-width list-disc space-y-3 ps-6">
          {c.hood.mrio.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <div className="mt-8">
          <SourcesToggle ids={[...SOURCES]} />
        </div>
      </Section>

      <FindSpot id="leontief1973" />
      <SkepticAsks ids={['complex']} />
      <NextPageLink current="count" />
    </>
  );
}
