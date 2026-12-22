import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Container } from '../components/atoms/Container';
import { ExternalLink } from '../components/atoms/ExternalLink';
import { MagneticButton } from '../components/atoms/MagneticButton';
import { TranslationNote, useExtra } from '../components/molecules/Extra';
import { ReadAloudButton } from '../components/molecules/ReadAloudButton';
import { Reveal } from '../components/molecules/Reveal';
import { SixtySeconds } from '../components/organisms/SixtySeconds';
import { factText, FACTS } from '../content/facts';
import { ROUTES } from '../data/routes';
import { SOURCES } from '../data/sources';
import { useSettings } from '../hooks/settings';
import { useLocalizedPath } from '../hooks/useLocalizedPath';
import { usePageMeta } from '../hooks/usePageMeta';
import { useI18n } from '../i18n/I18nProvider';
import { useWorld } from '../store/world';
import { WorldCaption } from '../world/WorldCaption';
import { WorldStage } from '../world/WorldStage';

function useWide(query = '(min-width: 1024px)') {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, [query]);
  return wide;
}

/** Feeds scroll progress through the story to the world (GSAP ScrollTrigger, loaded after the page is ready). */
function useStoryProgress(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let kill: (() => void) | undefined;
    let cancelled = false;
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top+=64',
        end: 'bottom bottom',
        onUpdate: (self) => useWorld.getState().setScene({ storyProgress: self.progress }),
      });
      kill = () => st.kill();
    });
    return () => {
      cancelled = true;
      kill?.();
      useWorld.getState().setScene({ storyProgress: 0 });
    };
  }, [ref]);
}

export default function HomePage() {
  usePageMeta('home');
  const { t } = useI18n();
  const { x, xLang } = useExtra();
  const h = t.home;
  const pathTo = useLocalizedPath();
  const { simplified } = useSettings();
  const [storyOpen, setStoryOpen] = useState(false);
  const storyRef = useRef<HTMLElement>(null);
  const wide = useWide();
  useStoryProgress(storyRef);

  const legend = [
    { key: 'dark', swatch: 'bg-[var(--w-house-dark)] ring-1 ring-ink/20' },
    { key: 'eroded', swatch: 'bg-[var(--w-erosion)] shadow-[inset_0_-3px_0_var(--w-ember)]' },
    { key: 'cracks', swatch: 'bg-[linear-gradient(135deg,transparent_40%,var(--w-crack)_42%,var(--w-crack)_52%,transparent_54%)] ring-1 ring-ink/20' },
    { key: 'glass', swatch: 'bg-[var(--w-shell-1)] ring-1 ring-ink/20' },
  ] as const;

  return (
    <>
      <section ref={storyRef} aria-labelledby="hero-title" className="relative">
        <div className="sticky top-16 z-0 h-[calc(100svh-4rem)] [margin-bottom:calc(-100svh+4rem)]">
          <WorldStage view="orbit" story pickable shiftX={wide ? 0.2 : 0} shiftY={wide ? 0 : 0.2} className="h-full w-full" />
          <WorldCaption className="absolute inset-x-3 top-3 z-20 sm:inset-x-auto sm:end-5 sm:top-auto sm:bottom-5 sm:w-[24rem]" />
        </div>

        {/* Chapter 0: the hero. */}
        <div className="relative z-10 flex min-h-[calc(100svh-4rem)] items-end pt-[46svh] pb-8 lg:items-center lg:pt-0 lg:pb-0">
          <Container>
            <div className="over-world max-w-[40rem] rounded-[2rem] p-6 sm:p-9 lg:max-w-[34rem] xl:max-w-[40rem]">
              <h1 id="hero-title" className="h-display max-sm:text-[2.3rem] max-sm:leading-[1.05]">
                <span className="ui-text mb-4 block text-[1rem] font-bold tracking-normal text-dough-deep">{t.meta.siteName}</span>
                <span className="block">{h.heroLineA}</span>
                <span className="mt-2 block">{h.heroLineB}</span>
              </h1>
              <p className="lead mt-6">{h.heroSub}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <MagneticButton variant="primary" onClick={() => setStoryOpen(true)} className="min-h-13 px-7 text-[1.05rem]">
                  {h.cta60}
                </MagneticButton>
                <Link
                  to={pathTo('what')}
                  viewTransition
                  className="ui-text inline-flex min-h-13 items-center rounded-full px-6 font-semibold text-ink ring-1 ring-line ring-inset no-underline hover:ring-ink-2"
                >
                  {h.ctaExplore}
                </Link>
                <ReadAloudButton />
              </div>
              {simplified && (
                <section aria-labelledby="home-short" className="mt-8 rounded-2xl bg-surface p-6 ring-2 ring-dough-deep">
                  <h2 id="home-short" className="ui-text text-[1.1rem] font-bold">
                    {t.ui.inShort}
                  </h2>
                  <ul className="mt-3 list-disc space-y-2 ps-6">
                    {h.summary.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </section>
              )}
              <details className="group mt-6 text-[0.95rem]" lang={xLang}>
                <summary className="ui-text inline-flex min-h-11 cursor-pointer items-center font-semibold text-ocean">{x.home.legendTitle}</summary>
                <ul className="mt-2 space-y-2">
                  {legend.map((l) => (
                    <li key={l.key} className="flex items-start gap-3">
                      <span aria-hidden="true" className={`mt-1 inline-block h-4 w-6 shrink-0 rounded ${l.swatch}`} />
                      <span>{x.home.legend[l.key]}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[0.88rem] text-ink-2">{x.home.worldHint}</p>
              </details>
            </div>
          </Container>
        </div>

        {/* Chapters 1–4: the hole, the ceiling, the dough, the view from above. */}
        <div lang={xLang}>
          <h2 className="sr-only">{x.home.storyTitle}</h2>
          {x.home.chapters.map((ch, i) => (
            <article key={ch.kicker} aria-labelledby={`chapter-${i}`} className="relative z-10 flex min-h-[100svh] items-end pb-10 sm:items-center sm:pb-0">
              <Container>
                <div className="over-world max-w-[34rem] rounded-[2rem] p-6 sm:p-8">
                  {i === 0 && <TranslationNote className="mb-4" />}
                  <p className="ui-text text-[0.9rem] font-bold tracking-wide text-dough-deep uppercase">{ch.kicker}</p>
                  <h3 id={`chapter-${i}`} className="h-section mt-2">
                    {ch.title}
                  </h3>
                  <div className="mt-4 space-y-3 text-[1.05rem]">
                    {ch.text.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                  {ch.facts && (
                    <dl className="mt-5 grid gap-4">
                      {ch.facts.map((f) => (
                        <div key={f.fact} className="border-s-4 border-dough ps-4">
                          <dt className="ui-text text-[2.2rem] leading-none font-extrabold tabular-nums">
                            {factText(f.fact)}
                            {FACTS[f.fact].unit === '%' ? '%' : ''}
                          </dt>
                          <dd className="mt-1 text-ink-2">
                            {f.label}{' '}
                            <ExternalLink href={SOURCES[f.source].url ?? '#'} className="ui-text text-[0.85rem] whitespace-nowrap">
                              {SOURCES[f.source].short ?? SOURCES[f.source].publisher}
                            </ExternalLink>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {i === 3 && (
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        to={pathTo('sandbox')}
                        viewTransition
                        className="ui-text inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-6 font-semibold text-bg no-underline hover:opacity-90"
                      >
                        {x.home.ctaSandbox}
                        <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
                      </Link>
                      <Link
                        to={pathTo('what')}
                        viewTransition
                        className="ui-text inline-flex min-h-12 items-center rounded-full px-6 font-semibold text-ink ring-1 ring-line ring-inset no-underline hover:ring-ink-2"
                      >
                        {h.ctaExplore}
                      </Link>
                    </div>
                  )}
                </div>
              </Container>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="intro-title" className="relative z-10 bg-bg py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Reveal>
            <h2 id="intro-title" className="h-section">
              {h.introTitle}
            </h2>
          </Reveal>
          <div className="prose-width space-y-5 text-[1.12rem]">
            {h.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="paths-title" className="relative z-10 bg-panel py-16 sm:py-24">
        <Container>
          <h2 id="paths-title" className="h-section">
            {h.pathsTitle}
          </h2>
          <ol className="mt-10 grid gap-x-10 gap-y-2 md:grid-cols-2">
            {ROUTES.filter((r) => r.key !== 'home').map((r, i) => (
              <li key={r.key}>
                <Link to={pathTo(r.key)} viewTransition className="group flex gap-5 border-t border-ink/25 py-6 text-ink no-underline">
                  <span aria-hidden="true" className="ui-text pt-1 text-[0.9rem] font-bold text-ink-2 tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>
                    <span className="ui-text block text-[1.35rem] font-bold group-hover:text-ocean group-hover:underline">{t.nav[r.key]}</span>
                    <span className="mt-1 block text-ink-2">{h.paths[r.key as keyof typeof h.paths]}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <SixtySeconds open={storyOpen} onClose={() => setStoryOpen(false)} />
    </>
  );
}
