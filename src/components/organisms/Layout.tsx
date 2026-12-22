import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { parsePath } from '../../data/routes';
import { useI18n } from '../../i18n/I18nProvider';
import { WorldHost } from '../../world/WorldHost';
import { useWorld } from '../../store/world';
import { Footer } from './Footer';
import { Header } from './Header';

function PageFallback() {
  const { t } = useI18n();
  return (
    <div className="ui-text flex min-h-[110vh] items-start justify-center pt-24 text-ink-2" role="status">
      {t.ui.loading}
    </div>
  );
}

/** The address decides the language: /uk/… is Ukrainian, / is English. */
function useLanguageFromAddress(pathname: string) {
  const { lang, setLang } = useI18n();
  const urlLang = parsePath(pathname).lang;
  // The sound engine is loaded only once the visitor turns sound on.
  useEffect(
    () =>
      useWorld.subscribe((s, prev) => {
        if (s.sound && !prev.sound) void import('../../world/sound').then((m) => m.startSound());
      }),
    [],
  );

  useEffect(() => {
    if (urlLang !== lang) void setLang(urlLang);
    // Only the address drives this; a finished switch must not trigger another.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlLang]);
}

/** Skip link, header, main and footer. After navigation, focus moves to the new page's h1. */
export function Layout() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  useLanguageFromAddress(pathname);
  const mainRef = useRef<HTMLElement>(null);
  const lastPath = useRef(pathname);

  useEffect(() => {
    // Only a real page change moves focus (not the first load, not a re-run of this effect).
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    window.scrollTo({ top: 0 });
    // A choice made on the last page does not carry over (pages clean up the rest themselves).
    useWorld.setState({ selection: null });
    const focusHeading = () => {
      const h1 = mainRef.current?.querySelector('h1');
      if (h1) {
        h1.setAttribute('tabindex', '-1');
        h1.focus({ preventScroll: true });
      } else mainRef.current?.focus({ preventScroll: true });
    };
    // The page may still be loading its code: try again once it has rendered.
    focusHeading();
    const raf = requestAnimationFrame(focusHeading);
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        onClick={(e) => {
          // Avoid hash navigation so the skip link also works with HashRouter.
          e.preventDefault();
          mainRef.current?.focus();
          mainRef.current?.scrollIntoView();
        }}
        className="sr-only-focusable ui-text fixed top-2 start-2 z-50 rounded-full bg-ink px-4 py-2 font-semibold text-bg"
      >
        {t.nav.skip}
      </a>
      <WorldHost />
      <Header />
      <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
