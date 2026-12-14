import { Container } from '../components/atoms/Container';
import { NextPageLink } from '../components/molecules/NextPageLink';
import { PageHeader } from '../components/molecules/PageHeader';
import { Section } from '../components/molecules/Section';
import { ObjectionForm } from '../components/organisms/ObjectionForm';
import { SkepticCard } from '../components/organisms/SkepticCard';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSettings } from '../hooks/settings';
import { useI18n } from '../i18n/I18nProvider';

export default function SkepticPage() {
  usePageMeta('skeptic');
  const { t } = useI18n();
  const s = t.skeptic;
  const total = s.items.length;
  const { reducedMotion } = useSettings();

  return (
    <>
      <PageHeader title={s.title} lead={s.lead} summary={s.summary} />

      <section aria-labelledby="objections-title" className="py-12 sm:py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="prose-width space-y-4 text-[1.08rem]">
              {s.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <nav aria-labelledby="objections-title">
              <h2 id="objections-title" className="ui-text text-[1rem] font-bold">
                {s.labels.index} ({total})
              </h2>
              <ol className="mt-3 flex flex-col">
                {s.items.map((it, i) => (
                  <li key={it.id}>
                    <a
                      href={`#objection-${it.id}`}
                      onClick={(e) => {
                        // Works with both BrowserRouter and HashRouter: no hash navigation.
                        e.preventDefault();
                        const el = document.getElementById(`objection-${it.id}`);
                        el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
                        el?.focus({ preventScroll: true });
                      }}
                      className="ui-text flex gap-3 border-b border-line py-2.5 text-[0.95rem] text-ink no-underline hover:text-ocean"
                    >
                      <span className="w-5 shrink-0 font-bold text-ink-2 tabular-nums">{i + 1}</span>
                      <span className="line-clamp-2">{it.objection}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
          <div className="mt-12">
            {s.items.map((it, i) => (
              <SkepticCard key={it.id} item={it} n={i + 1} total={total} />
            ))}
          </div>
        </Container>
      </section>

      <Section id="your-objection" title={s.form.title} lead={s.form.lead} tone="panel">
        <div className="max-w-3xl">
          <ObjectionForm />
        </div>
      </Section>

      <NextPageLink current="skeptic" />
    </>
  );
}
