import { useState } from 'react';
import { NextPageLink } from '../components/molecules/NextPageLink';
import { PageHeader } from '../components/molecules/PageHeader';
import { Section } from '../components/molecules/Section';
import { SourcesToggle } from '../components/molecules/SourcesToggle';
import { AudienceSwitcher } from '../components/organisms/AudienceSwitcher';
import { TrimTabDemo } from '../components/organisms/TrimTabDemo';
import type { AudienceId } from '../content/types';
import { usePageMeta } from '../hooks/usePageMeta';
import { useI18n } from '../i18n/I18nProvider';

export default function ActPage() {
  usePageMeta('act');
  const { t } = useI18n();
  const a = t.act;
  const [audience, setAudience] = useState<AudienceId>('adult');

  return (
    <>
      <PageHeader title={a.title} lead={a.lead} summary={a.summary} />

      <Section id="trim" title={a.trimTitle}>
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div className="space-y-4 text-[1.08rem]">
            {a.trimText.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <SourcesToggle ids={['fullerManual']} />
          </div>
          <TrimTabDemo />
        </div>
      </Section>

      <Section id="actions" title={a.actionsTitle} lead={a.actionsLead} tone="panel">
        <AudienceSwitcher value={audience} onChange={setAudience} label={a.actionsTitle}>
          {(id) => (
            <ul className={`grid gap-4 sm:grid-cols-2 ${id === 'child' ? 'kid-panel rounded-[2rem] p-6 text-[1.2rem]' : ''}`}>
              {a.actions[id].map((action) => (
                <li key={action} className={`rounded-2xl p-5 ${id === 'child' ? 'bg-white/60 dark:bg-black/20' : 'bg-surface ring-1 ring-line'}`}>
                  {action}
                </li>
              ))}
            </ul>
          )}
        </AudienceSwitcher>
      </Section>

      <Section id="time" title={a.timeTitle} tone="sand">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-4 text-[1.1rem]">
            {a.timeText.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <SourcesToggle ids={['korzybskiManhood']} />
          </div>
          <ol className="relative flex flex-col gap-6 border-s-2 border-sand ps-8">
            {a.generations.map((g) => (
              <li key={g.title} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 -start-[2.6rem] h-5 w-5 rounded-full border-4 border-sandpanel bg-dough"
                />
                <p className="ui-text text-[1.2rem] font-bold">{g.title}</p>
                <p className="mt-1">{g.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>


      <NextPageLink current="act" />
    </>
  );
}
