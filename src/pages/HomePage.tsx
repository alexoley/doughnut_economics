import { useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { Container } from '../components/atoms/Container';
import { MagneticButton } from '../components/atoms/MagneticButton';
import { ReadAloudButton } from '../components/molecules/ReadAloudButton';
import { Reveal } from '../components/molecules/Reveal';
import { HeroDoughnut } from '../components/organisms/DoughnutMark';
import { SixtySeconds } from '../components/organisms/SixtySeconds';
import { ROUTES } from '../data/routes';
import { useSettings } from '../hooks/settings';
import { useLocalizedPath } from '../hooks/useLocalizedPath';
import { usePageMeta } from '../hooks/usePageMeta';
import { useI18n } from '../i18n/I18nProvider';

export default function HomePage() {
  usePageMeta('home');
  const { t } = useI18n();
  const h = t.home;
  const pathTo = useLocalizedPath();
  const { simplified, reducedMotion } = useSettings();
  const [storyOpen, setStoryOpen] = useState(false);
  const glowRef = useRef<HTMLDivElement>(null);

  // Soft light that follows a mouse pointer across the hero (not on touch).
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !glowRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    glowRef.current.style.setProperty('--mx', `${e.clientX - r.left}px`);
    glowRef.current.style.setProperty('--my', `${e.clientY - r.top}px`);
    glowRef.current.style.opacity = '1';
  };

  return (
    <>
      <section
        aria-labelledby="hero-title"
        onPointerMove={onPointerMove}
        className="soft-bg relative overflow-hidden pt-10 pb-16 sm:pt-16 lg:pb-24"
      >
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(28rem 28rem at var(--mx, 50%) var(--my, 30%), color-mix(in oklab, var(--c-dough) 18%, transparent), transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          data-parallax="-30"
          className="pointer-events-none absolute -top-24 -end-24 h-80 w-80 rounded-full bg-[color-mix(in_oklab,var(--c-sand)_35%,transparent)] blur-3xl"
        />
        <div
          aria-hidden="true"
          data-parallax="40"
          className="pointer-events-none absolute bottom-0 -start-32 h-96 w-96 rounded-full bg-[color-mix(in_oklab,var(--c-ocean)_14%,transparent)] blur-3xl"
        />
        <Container className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
          <div>
            <h1 id="hero-title" className="h-display">
              <span className="ui-text mb-5 block text-[1rem] font-bold tracking-normal text-dough-deep">{t.meta.siteName}</span>
              <span className="block">{h.heroLineA}</span>
              <span className="mt-2 block">{h.heroLineB}</span>
            </h1>
            <p className="lead prose-width mt-7">{h.heroSub}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <MagneticButton variant="primary" onClick={() => setStoryOpen(true)} className="min-h-13 px-7 text-[1.05rem]">
                {h.cta60}
              </MagneticButton>
              <Link
                to={pathTo('what')}
                className="ui-text inline-flex min-h-13 items-center rounded-full px-6 font-semibold text-ink ring-1 ring-line ring-inset no-underline hover:ring-ink-2"
              >
                {h.ctaExplore}
              </Link>
              <ReadAloudButton />
            </div>
            {simplified && (
              <section aria-labelledby="home-short" className="prose-width mt-8 rounded-2xl bg-surface p-6 ring-2 ring-dough-deep">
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
          </div>
          <div className="mx-auto w-full max-w-[30rem] lg:max-w-none">
            <HeroDoughnut label={h.heroImageLabel} />
          </div>
        </Container>
      </section>

      <section aria-labelledby="intro-title" className="py-16 sm:py-24">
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

      <section aria-labelledby="paths-title" className="bg-panel py-16 sm:py-24">
        <Container>
          <h2 id="paths-title" className="h-section">
            {h.pathsTitle}
          </h2>
          <ol className="mt-10 grid gap-x-10 gap-y-2 md:grid-cols-2">
            {ROUTES.filter((r) => r.key !== 'home').map((r, i) => (
              <li key={r.key}>
                <Link
                  to={pathTo(r.key)}
                  className="group flex gap-5 border-t border-ink/25 py-6 text-ink no-underline"
                >
                  <span aria-hidden="true" className="ui-text pt-1 text-[0.9rem] font-bold text-ink-2 tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>
                    <span className="ui-text block text-[1.35rem] font-bold group-hover:text-ocean group-hover:underline">
                      {t.nav[r.key]}
                    </span>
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
