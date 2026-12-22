import { NextPageLink } from '../components/molecules/NextPageLink';
import { FindSpot } from '../components/molecules/FindSpot';
import { SkepticAsks } from '../components/molecules/SkepticAsks';
import { PageHeader } from '../components/molecules/PageHeader';
import { Section } from '../components/molecules/Section';
import { SourcesToggle } from '../components/molecules/SourcesToggle';
import { StatCounter } from '../components/molecules/StatCounter';
import { Badge } from '../components/atoms/Badge';
import { CeilingGame } from '../components/organisms/CeilingGame';
import { InequalityBars } from '../components/organisms/InequalityBars';
import { CeilingExplorer } from '../components/organisms/CeilingExplorer';
import { HoleExplorer } from '../components/organisms/HoleExplorer';
import { usePageMeta } from '../hooks/usePageMeta';
import { useI18n } from '../i18n/I18nProvider';

export default function WhyPage() {
  usePageMeta('why');
  const { t } = useI18n();
  const w = t.why;

  return (
    <>
      <PageHeader title={w.title} lead={w.lead} summary={w.summary} view="why" />

      <Section id="hole" title={w.holeTitle} lead={w.holeLead}>
        <HoleExplorer />
        <p className="prose-width mt-10 flex flex-wrap items-baseline gap-2 text-[1.05rem]">
          <Badge kind="official" />
          <span>{w.holeStat}</span>
        </p>
        <div className="mt-3">
          <SourcesToggle ids={['dealDoughnut', 'fanningRaworth2025']} />
        </div>
      </Section>

      <Section id="ceiling" title={w.ceilingTitle} lead={w.ceilingLead} tone="panel">
        <CeilingExplorer />
        <div className="mt-14">
          <CeilingGame />
        </div>
      </Section>

      <Section id="data" title={w.dataTitle} lead={w.dataLead}>
        <div className="grid gap-10 sm:grid-cols-3">
          <StatCounter value={7} suffix=" / 9" label={w.stats.boundaries} certainty="estimate" source="phc2025" />
          <StatCounter value={35} prefix="≈" suffix="%" label={w.stats.shortfall} certainty="official" source="fanningRaworth2025" />
          <StatCounter value={2} prefix="≈" suffix="×" label={w.stats.overshoot} certainty="official" source="fanningRaworth2025" />
        </div>
        <p className="prose-width mt-8 text-ink-2">{w.stats.boundariesNote}</p>
        <p className="prose-width mt-4 text-[1.1rem]">{w.stats.gdp}</p>

        <div className="mt-16 grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <h3 className="h-card text-[1.6rem]">{w.inequalityTitle}</h3>
            <p className="mt-3 text-ink-2">{w.inequalityLead}</p>
          </div>
          <InequalityBars />
        </div>
        <div className="mt-10">
          <SourcesToggle ids={['phc2025', 'fanningRaworth2025', 'eciOxford2025', 'dealDoughnut']} />
        </div>
      </Section>

      <FindSpot id="montreal1987" />
      <SkepticAsks ids={['data']} />
      <NextPageLink current="why" />
    </>
  );
}
