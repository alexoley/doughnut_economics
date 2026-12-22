import { Badge } from '../components/atoms/Badge';
import { useExtra } from '../components/molecules/Extra';
import { PageHeader } from '../components/molecules/PageHeader';
import { Section } from '../components/molecules/Section';
import { SourceList } from '../components/molecules/SourceList';
import { FindsList } from '../components/organisms/FindsList';
import type { Certainty } from '../content/types';
import { SOURCE_IDS } from '../data/sources';
import { usePageMeta } from '../hooks/usePageMeta';
import { useI18n } from '../i18n/I18nProvider';

const KINDS: Certainty[] = ['official', 'estimate', 'example', 'illustrative'];

export default function AboutPage() {
  usePageMeta('about');
  const { t } = useI18n();
  const { x, xLang } = useExtra();
  const a = t.about;

  return (
    <>
      <PageHeader title={a.title} lead={a.lead} summary={[a.lead]} view="about" />

      <Section id="method" title={a.methodTitle}>
        <ul className="prose-width list-disc space-y-3 ps-6">
          {a.method.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
        <h3 className="h-card mt-12">{a.badgesTitle}</h3>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {KINDS.map((k) => (
            <div key={k} className="flex items-start gap-3">
              <dt className="pt-0.5">
                <Badge kind={k} />
              </dt>
              <dd>{a.badges[k]}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="corrections" title={a.correctionsTitle} tone="sand">
        <ul className="prose-width list-disc space-y-3 ps-6">
          {a.corrections.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </Section>

      <Section id="weak" title={a.weakTitle}>
        <ul className="prose-width list-disc space-y-3 ps-6">
          {a.weak.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </Section>

      <Section id="finds" title={x.finds.title} titleLang={xLang}>
        <p className="prose-width mb-8 text-[1.08rem]" lang={xLang}>
          {x.finds.lead}
        </p>
        <FindsList />
      </Section>

      <Section id="sources" title={a.sourcesTitle} tone="panel">
        <SourceList ids={SOURCE_IDS} className="prose-width" />
      </Section>

      <Section id="license" title={a.licenseTitle}>
        <div className="grid gap-10 md:grid-cols-2">
          <div className="space-y-3">
            {a.license.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
          <div>
            <h3 className="h-card">{a.privacyTitle}</h3>
            <div className="mt-3 space-y-3">
              {a.privacy.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
