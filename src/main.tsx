import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
// Self-hosted fonts so the site works offline and without CDNs.
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-700.css';
import '@fontsource/manrope/latin-800.css';
import '@fontsource/manrope/cyrillic-500.css';
import '@fontsource/manrope/cyrillic-700.css';
import '@fontsource/manrope/cyrillic-800.css';
import '@fontsource/source-serif-4/latin-400.css';
import '@fontsource/source-serif-4/latin-600.css';
import '@fontsource/source-serif-4/cyrillic-400.css';
import '@fontsource/source-serif-4/cyrillic-600.css';
// Scripts Manrope and Source Serif 4 don't cover. Only the @font-face rules ship
// with every page (about 1 KB); a font file is downloaded only on pages in that
// language, because only html:lang(hi|bn|ar) asks for these families.
// Chinese uses the system CJK font (PingFang, Microsoft YaHei, Noto Sans CJK).
import '@fontsource/noto-sans-devanagari/devanagari-400.css';
import '@fontsource/noto-sans-devanagari/devanagari-700.css';
import '@fontsource/noto-sans-bengali/bengali-400.css';
import '@fontsource/noto-sans-bengali/bengali-700.css';
import '@fontsource/noto-naskh-arabic/arabic-400.css';
import '@fontsource/noto-naskh-arabic/arabic-700.css';
import '@fontsource/noto-sans-arabic/arabic-700.css';
import '@fontsource/noto-sans-arabic/arabic-800.css';
import './styles/index.css';
import App, { ROUTER_MODE, preloadAllPagesWhenIdle, preloadPage } from './App';
import type { Lang } from './content/types';
import { DEFAULT_LANG, isLang, localizedPath, parsePath } from './data/routes';
import { applyDocumentLanguage, detectPreferredLang, loadContent } from './i18n/I18nProvider';

/** Which language to start in. On the real site the address decides. */
function startLang(root: HTMLElement): Lang {
  // Prerendered page: hydrate in the language the HTML was rendered in
  // (the shared 404 page is English whatever the address says).
  if (isLang(root.dataset.lang)) return root.dataset.lang;
  if (ROUTER_MODE === 'browser') return parsePath(window.location.pathname).lang;
  if (ROUTER_MODE === 'hash') {
    const path = window.location.hash.replace(/^#/, '');
    if (path) return parsePath(path).lang;
    const preferred = detectPreferredLang();
    if (preferred !== DEFAULT_LANG) window.location.replace(`#${localizedPath(preferred, 'home')}`);
    return preferred;
  }
  return detectPreferredLang();
}

async function bootstrap() {
  const root = document.getElementById('root')!;
  const prerendered = ROUTER_MODE === 'browser' && root.firstElementChild !== null;
  const lang = startLang(root);
  const [content] = await Promise.all([
    loadContent(lang),
    prerendered ? preloadPage(parsePath(window.location.pathname).key).catch(() => undefined) : undefined,
  ]);
  applyDocumentLanguage(content);
  const app = (
    <StrictMode>
      <App initialLang={lang} initialContent={content} />
    </StrictMode>
  );
  if (prerendered) {
    hydrateRoot(root, app, {
      onRecoverableError: (error) => console.error('[hydration]', error),
    });
  } else {
    createRoot(root).render(app);
  }
  preloadAllPagesWhenIdle();
}

void bootstrap();
