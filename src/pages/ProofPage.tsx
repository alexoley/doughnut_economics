import { lazy, Suspense } from 'react';
import { Badge } from '../components/atoms/Badge';
import { NextPageLink } from '../components/molecules/NextPageLink';
import { FindSpot } from '../components/molecules/FindSpot';
import { SkepticAsks } from '../components/molecules/SkepticAsks';
import { PageHeader } from '../components/molecules/PageHeader';
import { Section } from '../components/molecules/Section';
import { SourcesToggle } from '../components/molecules/SourcesToggle';
import { StatCounter } from '../components/molecules/StatCounter';
import { useExtra } from '../components/molecules/Extra';
import { DataYears } from '../components/organisms/DataYears';

import { Timeline } from '../components/organisms/Timeline';
import { usePageMeta } from '../hooks/usePageMeta';
import { useI18n } from '../i18n/I18nProvider';

/**
 * The globe carries the world's land outlines and d3-geo (about 30 KB gzip): it is
 * a separate chunk, so the first screen does not wait for it. The prerendered
 * HTML still contains the whole globe and list.
 */
const DealMap = lazy(() => import('../components/organisms/DealMap').then((m) => ({ default: m.DealMap })));

export default function ProofPage() {
  usePageMeta('proof');
  const { t } = useI18n();
  const { x, xLang } = useExtra();
  const p = t.proof;

  return (
    <>
      <PageHeader title={p.title} lead={p.lead} summary={p.summary} view="proof" />

      <Section id="numbers" title={p.countersTitle}>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <StatCounter value={50} label={p.counters.overview} certainty="official" source="dealOverview2025" />
          <StatCounter value={100} suffix="+" label={p.counters.talks} certainty="estimate" source="dealOverview2025" />
          <StatCounter value={31} label={p.counters.beyond} certainty="official" source="hlegUnctadNews" />
          <StatCounter value={5.5} decimals={1} prefix="> " label={p.counters.tfff} certainty="official" source="tfffLaunch" />
        </div>
        <p className="prose-width mt-10 rounded-2xl bg-sandpanel p-6 text-[0.98rem]">{p.countNote}</p>
      </Section>

      <Section id="years" title={x.years.title} titleLang={xLang} tone="sand">
        <DataYears />
        <div className="mt-6">
          <SourcesToggle ids={['fanningRaworth2025']} />
        </div>
      </Section>

      <Section id="map" title={p.mapTitle} lead={p.mapLead} tone="panel">
        <Suspense fallback={<div className="min-h-[40rem]" />}>
          <DealMap />
        </Suspense>
        <div className="mt-8">
          <SourcesToggle ids={['dealOverview2025', 'dealCaseStudies', 'dealCitiesGuide', 'besharaDeal2025']} />
        </div>
      </Section>

      <Section id="timeline" title={p.timelineTitle}>
        <Timeline events={p.timeline} />
      </Section>

      <Section id="beyond" title={p.beyondTitle} tone="sand">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-4">
            {p.beyondText.map((x) => (
              <p key={x}>{x}</p>
            ))}
            <p className="ui-text font-semibold">{p.beyondPrinciples}</p>
          </div>
          <ul className="flex flex-col gap-4">
            {p.beyondDims.map((dim, i) => (
              <li key={dim.title} className="rounded-2xl bg-surface p-5 ring-1 ring-line">
                <span
                  aria-hidden="true"
                  className={`mb-3 block h-1.5 w-14 rounded-full ${['bg-dough', 'bg-sand', 'bg-ocean'][i]}`}
                />
                <p className="ui-text text-[1.1rem] font-bold">{dim.title}</p>
                <p className="mt-1">{dim.text}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="prose-width mt-8 border-s-4 border-ink ps-5 text-[0.98rem]">{p.beyondCaveat}</p>
        <div className="mt-6">
          <SourcesToggle ids={['hlegReport', 'hlegUnctadNews']} />
        </div>
      </Section>

      <Section id="tfff" title={p.tfffTitle}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div>
            <div className="space-y-4">
              {p.tfffText.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </div>
            <ol className="mt-8 flex flex-col gap-4">
              {p.tfffSteps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="ui-text inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-dough font-bold text-[var(--c-on-dough)]"
                  >
                    {i + 1}
                  </span>
                  <div>
                    <p className="ui-text font-bold">{s.title}</p>
                    <p className="mt-0.5">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <ul className="flex flex-col gap-3">
              {[p.tfffNumbers.target, p.tfffNumbers.pledged, p.tfffNumbers.communities].map((n) => (
                <li key={n} className="ui-text flex flex-wrap items-center gap-2 border-t-2 border-ink pt-3 text-[1.15rem] font-bold">
                  {n} <Badge kind="official" />
                </li>
              ))}
            </ul>
            <h3 className="ui-text mt-10 text-[1.1rem] font-bold">{p.tfffCaveatsTitle}</h3>
            <ul className="mt-3 list-disc space-y-2 ps-6">
              {p.tfffCaveats.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-8">
          <SourcesToggle ids={['tfffLaunch', 'tfffWri', 'tfffUndp', 'tfffNorway', 'tfffMongabay', 'tfffNetherlands']} />
        </div>
      </Section>

      <FindSpot id="amsterdam2020" />
      <SkepticAsks ids={['evidence', 'western']} />
      <NextPageLink current="proof" />
    </>
  );
}
