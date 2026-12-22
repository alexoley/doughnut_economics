import { NextPageLink } from '../components/molecules/NextPageLink';
import { FindSpot } from '../components/molecules/FindSpot';
import { SkepticAsks } from '../components/molecules/SkepticAsks';
import { PageHeader } from '../components/molecules/PageHeader';
import { Section } from '../components/molecules/Section';
import { SourcesToggle } from '../components/molecules/SourcesToggle';
import { BuildDoughnut } from '../components/organisms/BuildDoughnut';
import { DoughnutChart } from '../components/organisms/DoughnutChart';
import { useExtra } from '../components/molecules/Extra';
import { DOUGHNUT_SOURCES } from '../data/doughnut';
import type { SourceId } from '../data/sources';
import { usePageMeta } from '../hooks/usePageMeta';
import { useI18n } from '../i18n/I18nProvider';

const IDEA_SOURCES: Record<string, SourceId> = {
  sufficiency: 'frankfurt1987',
  leontief: 'leontiefNobel',
  fuller: 'fullerManual',
  korzybski: 'korzybskiManhood',
};

export default function WhatIsPage() {
  usePageMeta('what');
  const { t } = useI18n();
  const { x, xLang } = useExtra();
  const w = t.what;

  return (
    <>
      <PageHeader title={w.title} lead={w.lead} summary={w.summary} view="what" />

      <Section id="build" title={x.build.title} titleLang={xLang}>
        <BuildDoughnut />
      </Section>

      <Section id="chart" title={w.chartTitle} lead={w.chartText} tone="panel">
        <DoughnutChart />
        <div className="mt-8">
          <SourcesToggle ids={[...DOUGHNUT_SOURCES, 'raworthBook']} />
        </div>
      </Section>

      <Section id="rings" title={w.ringsTitle}>
        <div className="grid gap-8 md:grid-cols-3">
          {(
            [
              ['foundation', 'bg-sand'],
              ['space', 'bg-dough'],
              ['ceiling', 'bg-[color-mix(in_oklab,var(--c-ocean)_42%,var(--c-surface))]'],
            ] as const
          ).map(([key, swatch]) => (
            <div key={key} className="border-t-2 border-ink pt-5">
              <span aria-hidden="true" className={`mb-4 block h-2.5 w-16 rounded-full ${swatch}`} />
              <h3 className="h-card">{w.rings[key].title}</h3>
              <p className="mt-3">{w.rings[key].text}</p>
            </div>
          ))}
        </div>
        <p className="prose-width mt-10 rounded-2xl bg-surface p-6 text-[0.98rem] ring-1 ring-line">{w.countNote}</p>
      </Section>

      <Section id="ideas" title={w.ideasTitle} lead={w.ideasLead}>
        <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
          {w.ideas.map((idea) => (
            <article key={idea.id} className="border-t border-ink/30 pt-6">
              <h3 className="h-card">{idea.title}</h3>
              <p className="ui-text mt-1 text-[0.9rem] font-semibold text-ink-2">{idea.who}</p>
              <p className="mt-4">{idea.text}</p>
              <p className="mt-4 border-s-4 border-dough ps-4 text-[0.98rem]">{idea.inDoughnut}</p>
            </article>
          ))}
        </div>
        <div className="mt-10">
          <SourcesToggle ids={Object.values(IDEA_SOURCES)} />
        </div>
      </Section>

      <FindSpot id="oxfam2012" />
      <SkepticAsks ids={['utopia']} />
      <NextPageLink current="what" />
    </>
  );
}
