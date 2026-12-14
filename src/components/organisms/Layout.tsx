import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { parsePath } from '../../data/routes';
import { useI18n } from '../../i18n/I18nProvider';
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
  useEffect(() => {
    if (urlLang !== lang) void setLang(urlLang);
    // Only the address drives this; a finished switch must not trigger another.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlLang]);
}

/** Skip link, header, main and footer. Moves focus to <main> after navigation. */
export function Layout() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  useLanguageFromAddress(pathname);
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    mainRef.current?.focus({ preventScroll: true });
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
