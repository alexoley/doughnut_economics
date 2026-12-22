import { useSearchParams } from 'react-router';
import { NextPageLink } from '../components/molecules/NextPageLink';
import { FindSpot } from '../components/molecules/FindSpot';
import { SkepticAsks } from '../components/molecules/SkepticAsks';
import { PageHeader } from '../components/molecules/PageHeader';
import { Container } from '../components/atoms/Container';
import { AudienceSwitcher, isAudience } from '../components/organisms/AudienceSwitcher';
import type { AudienceId } from '../content/types';
import { BENEFIT_ICONS } from '../data/audiences';
import { usePageMeta } from '../hooks/usePageMeta';
import { useI18n } from '../i18n/I18nProvider';

function AudiencePanel({ id }: { id: AudienceId }) {
  const { t } = useI18n();
  const f = t.forYou;
  const a = f.audiences[id];
  const kid = id === 'child';
  const icons = BENEFIT_ICONS[id];

  return (
    <article className={kid ? 'kid-panel rounded-[2rem] p-6 sm:p-10' : ''} data-testid={`panel-${id}`}>
      <h3 className={kid ? 'text-[clamp(2rem,1.6rem+2vw,3rem)] font-extrabold' : 'h-section'}>{a.title}</h3>
      <p className={`prose-width mt-4 ${kid ? 'text-[1.3rem] leading-relaxed' : 'lead'}`}>{a.intro}</p>

      <h4 className="sr-only">{f.benefitsLabel}</h4>
      <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {a.benefits.map((b, i) => {
          const Icon = icons[i];
          return (
            <li key={b.title} className={`flex gap-4 ${kid ? 'rounded-3xl bg-white/60 p-5 dark:bg-black/20' : ''}`}>
              {!kid && (
                <span aria-hidden="true" className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-panel">
                  <Icon className="h-6 w-6 text-dough-deep" />
                </span>
              )}
              <div>
                <p className={`ui-text font-bold ${kid ? 'text-[1.4rem]' : 'text-[1.15rem]'}`}>{b.title}</p>
                <p className={`mt-1 ${kid ? 'text-[1.15rem]' : ''}`}>{b.text}</p>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <figure className={`m-0 rounded-3xl p-7 ${kid ? 'bg-white/60 dark:bg-black/20' : 'bg-sandpanel'}`}>
          <figcaption className="ui-text text-[0.85rem] font-semibold text-ink-2">
            {f.personaLabel}: <span className="text-ink">{a.persona.name}</span>
          </figcaption>
          <blockquote className="mt-3 text-[1.12rem] leading-relaxed">{a.persona.story}</blockquote>
        </figure>
        <div className="self-start border-s-4 border-ink ps-5">
          <p className="ui-text text-[0.95rem] font-bold">{f.hardLabel}</p>
          <p className="mt-2">{a.hard}</p>
        </div>
      </div>
    </article>
  );
}

export default function ForYouPage() {
  usePageMeta('forYou');
  const { t } = useI18n();
  const f = t.forYou;
  const [params, setParams] = useSearchParams();
  const fromUrl = params.get('audience');
  const audience: AudienceId = isAudience(fromUrl) ? fromUrl : 'poor';

  const onChange = (id: AudienceId) => {
    const next = new URLSearchParams(params);
    next.set('audience', id);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <>
      <PageHeader title={f.title} lead={f.lead} summary={f.summary} view="forYou" />
      <section aria-labelledby="audiences-title" className="py-12 sm:py-16">
        <Container>
          <h2 id="audiences-title" className="sr-only">
            {f.tabsLabel}
          </h2>
          <AudienceSwitcher value={audience} onChange={onChange} label={f.tabsLabel}>
            {(id) => <AudiencePanel id={id} />}
          </AudienceSwitcher>
        </Container>
      </section>
      <FindSpot id="glasgow44" />
      <SkepticAsks ids={['milanovic']} />
      <NextPageLink current="forYou" />
    </>
  );
}
