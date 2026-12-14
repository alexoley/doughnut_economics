import { NextPageLink } from '../components/molecules/NextPageLink';
import { PageHeader } from '../components/molecules/PageHeader';
import { Section } from '../components/molecules/Section';
import { SourcesToggle } from '../components/molecules/SourcesToggle';
import { StatCounter } from '../components/molecules/StatCounter';
import { Badge } from '../components/atoms/Badge';
import { CeilingGame } from '../components/organisms/CeilingGame';
import { InequalityBars } from '../components/organisms/InequalityBars';
import { NeedsExplorer } from '../components/organisms/NeedsExplorer';
import { CEILING_EMOJI, CEILING_ORDER } from '../data/doughnut';
import { usePageMeta } from '../hooks/usePageMeta';
import { useI18n } from '../i18n/I18nProvider';

export default function WhyPage() {
  usePageMeta('why');
  const { t } = useI18n();
  const w = t.why;

  return (
    <>
      <PageHeader title={w.title} lead={w.lead} summary={w.summary} />

      <Section id="hole" title={w.holeTitle} lead={w.holeLead}>
        <NeedsExplorer />
        <p className="prose-width mt-10 flex flex-wrap items-baseline gap-2 text-[1.05rem]">
          <Badge kind="official" />
          <span>{w.holeStat}</span>
        </p>
        <div className="mt-3">
          <SourcesToggle ids={['dealDoughnut', 'fanningRaworth2025']} />
        </div>
      </Section>

      <Section id="ceiling" title={w.ceilingTitle} lead={w.ceilingLead} tone="panel">
        <CeilingGame />
        <div className="kid-panel mt-12 rounded-[2rem] p-6 sm:p-8">
          <h3 className="text-[1.6rem] font-extrabold">{w.kidsTitle}</h3>
          <p className="mt-1 text-[1.05rem]">{w.kidsLead}</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CEILING_ORDER.map((id) => (
              <li key={id} className="flex gap-3 rounded-2xl bg-white/60 p-4 dark:bg-black/20">
                <span aria-hidden="true" className="text-[2rem] leading-none">
                  {CEILING_EMOJI[id]}
                </span>
                <span>
                  <span className="block text-[1.05rem] font-bold">{t.doughnut.ceilings[id].name}</span>
                  <span className="mt-1 block text-[1rem] leading-snug">{t.doughnut.ceilings[id].kid}</span>
                </span>
              </li>
            ))}
          </ul>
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

      <NextPageLink current="why" />
    </>
  );
}
