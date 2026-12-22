import { LazyMotion, MotionConfig } from 'motion/react';
import { lazy, useState, type ComponentType, type ReactNode } from 'react';
import { BrowserRouter, HashRouter, MemoryRouter, Outlet, Route, Routes, StaticRouter, useParams } from 'react-router';
import { Layout } from './components/organisms/Layout';
import type { Content, Lang, RouteKey } from './content/types';
import { DEFAULT_LANG, isLang, localizedPath } from './data/routes';
import { SettingsProvider, useSettings } from './hooks/settings';
import { I18nProvider } from './i18n/I18nProvider';
import HomePage from './pages/HomePage';

/**
 * A code-split page that can be fetched ahead of time. Once preloaded it renders
 * without suspending, so hydrating a prerendered page never shows a fallback.
 */
type PageComponent = ComponentType<object>;
function lazyPage(load: () => Promise<{ default: PageComponent }>) {
  let loaded: PageComponent | null = null;
  const Lazy = lazy(() => load().then((m) => ((loaded = m.default), m)));
  function Page() {
    // Decided once per mount, so a page that started lazily never swaps component type.
    const [Ready] = useState(() => loaded);
    return Ready ? <Ready /> : <Lazy />;
  }
  Page.preload = () => load().then((m) => void (loaded = m.default));
  return Page;
}

// Every page except the home page is code-split and loaded on demand.
const PAGES = {
  what: lazyPage(() => import('./pages/WhatIsPage')),
  why: lazyPage(() => import('./pages/WhyPage')),
  forYou: lazyPage(() => import('./pages/ForYouPage')),
  sandbox: lazyPage(() => import('./pages/SandboxPage')),
  count: lazyPage(() => import('./pages/CountPage')),
  proof: lazyPage(() => import('./pages/ProofPage')),
  skeptic: lazyPage(() => import('./pages/SkepticPage')),
  act: lazyPage(() => import('./pages/ActPage')),
  about: lazyPage(() => import('./pages/AboutPage')),
};
const NotFoundPage = lazyPage(() => import('./pages/NotFoundPage'));
const {
  what: WhatIsPage,
  why: WhyPage,
  forYou: ForYouPage,
  sandbox: SandboxPage,
  count: CountPage,
  proof: ProofPage,
  skeptic: SkepticPage,
  act: ActPage,
  about: AboutPage,
} = PAGES;

/** Fetch the code for the page at this route (null = the 404 page). */
export function preloadPage(key: RouteKey | null): Promise<void> {
  if (key === 'home') return Promise.resolve();
  return key === null ? NotFoundPage.preload() : PAGES[key].preload();
}

/** After the first page is ready, fetch the other pages quietly so moving between them is instant. */
export function preloadAllPagesWhenIdle(): void {
  if (typeof window === 'undefined') return;
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  const run = () => {
    for (const key of Object.keys(PAGES) as Array<keyof typeof PAGES>) void PAGES[key].preload().catch(() => undefined);
  };
  if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 6000 });
  else window.setTimeout(run, 3000);
}

/**
 * VITE_ROUTER picks the router at build time:
 *  - "browser" (default): clean URLs; every page is also prerendered to static HTML;
 *  - "hash": works on any static host (GitHub Pages, S3, a USB stick);
 *  - "memory": no URL changes at all, for embedding in sandboxed frames.
 */
export const ROUTER_MODE = import.meta.env.VITE_ROUTER ?? (import.meta.env.VITE_HASH_ROUTER === 'true' ? 'hash' : 'browser');

/** Motion's animation code is a separate chunk: the first screen only needs the lightweight `m` components. */
const loadMotionFeatures = () => import('./lib/motionFeatures').then((m) => m.default);

function MotionPrefs({ children }: { children: ReactNode }) {
  const { reducedMotion } = useSettings();
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>{children}</MotionConfig>
    </LazyMotion>
  );
}

/** "/uk/…", "/ru/…": only our languages are valid prefixes ("/en/" lives at "/"). */
function LangPrefix() {
  const { lang } = useParams();
  return isLang(lang) && lang !== DEFAULT_LANG ? <Outlet /> : <NotFoundPage />;
}

function pageRoutes() {
  return (
    <>
      <Route index element={<HomePage />} />
      <Route path="what-is-doughnut" element={<WhatIsPage />} />
      <Route path="why-it-matters" element={<WhyPage />} />
      <Route path="for-you" element={<ForYouPage />} />
      <Route path="sandbox" element={<SandboxPage />} />
      <Route path="how-to-count" element={<CountPage />} />
      <Route path="proof" element={<ProofPage />} />
      <Route path="skeptic" element={<SkepticPage />} />
      <Route path="act" element={<ActPage />} />
      <Route path="about" element={<AboutPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/">{pageRoutes()}</Route>
        <Route path=":lang" element={<LangPrefix />}>
          {pageRoutes()}
        </Route>
      </Route>
    </Routes>
  );
}

function AppRouter({ lang, location, children }: { lang: Lang; location?: string; children: ReactNode }) {
  if (location !== undefined) return <StaticRouter location={location}>{children}</StaticRouter>;
  if (ROUTER_MODE === 'hash') return <HashRouter>{children}</HashRouter>;
  if (ROUTER_MODE === 'memory') return <MemoryRouter initialEntries={[localizedPath(lang, 'home')]}>{children}</MemoryRouter>;
  return <BrowserRouter>{children}</BrowserRouter>;
}

export default function App({
  initialLang,
  initialContent,
  location,
}: {
  initialLang: Lang;
  initialContent: Content;
  /** Set only when rendering on the server (prerender). */
  location?: string;
}) {
  return (
    <SettingsProvider>
      <I18nProvider initialLang={initialLang} initialContent={initialContent}>
        <MotionPrefs>
          <AppRouter lang={initialLang} location={location}>
            <AppRoutes />
          </AppRouter>
        </MotionPrefs>
      </I18nProvider>
    </SettingsProvider>
  );
}
