import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Content, Lang } from '../content/types';
import { isLang } from '../data/routes';
import { STORAGE_KEYS, readStorage, writeStorage } from '../lib/storage';

/**
 * A deliberately small translation layer: each language is one typed module,
 * loaded on demand so visitors only download the language they read.
 */
const loaders: Record<Lang, () => Promise<{ default: Content }>> = {
  uk: () => import('../content/uk'),
  en: () => import('../content/en'),
  zh: () => import('../content/zh'),
  hi: () => import('../content/hi'),
  es: () => import('../content/es'),
  ar: () => import('../content/ar'),
  fr: () => import('../content/fr'),
  bn: () => import('../content/bn'),
  pt: () => import('../content/pt'),
  ru: () => import('../content/ru'),
  id: () => import('../content/id'),
};

export async function loadContent(lang: Lang): Promise<Content> {
  const mod = await loaders[lang]();
  return mod.default;
}

/** Set <html lang> and <html dir> — called before first render and on every switch. */
export function applyDocumentLanguage(content: Content): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = content.meta.htmlLang;
  document.documentElement.dir = content.meta.dir;
}

/**
 * The visitor's likely language: ?lang= → saved choice → browser languages → English.
 * Only used where the address carries no language (embedded and hash builds,
 * first visit). On the real site the URL decides, so every page has one language.
 */
export function detectPreferredLang(): Lang {
  try {
    const fromQuery = new URLSearchParams(window.location.search).get('lang');
    if (isLang(fromQuery)) return fromQuery;
  } catch {
    /* ignore malformed URLs */
  }
  const saved = readStorage(STORAGE_KEYS.lang);
  if (isLang(saved)) return saved;
  const prefs = typeof navigator !== 'undefined' ? navigator.languages ?? [navigator.language] : [];
  for (const tag of prefs) {
    const base = tag?.toLowerCase().split('-')[0];
    if (!base) continue;
    if (isLang(base)) return base;
    if (base === 'be' || base === 'kk') return 'ru';
    if (base === 'in' || base === 'ms') return 'id'; // legacy code / mutually intelligible Malay
  }
  return 'en';
}

interface I18nValue {
  lang: Lang;
  t: Content;
  setLang: (lang: Lang) => Promise<void>;
  switching: boolean;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  initialLang,
  initialContent,
  children,
}: {
  initialLang: Lang;
  initialContent: Content;
  children: ReactNode;
}) {
  const [state, setState] = useState({ lang: initialLang, t: initialContent });
  const [switching, setSwitching] = useState(false);
  const latest = useRef(initialLang);

  const setLang = useCallback(async (lang: Lang) => {
    latest.current = lang;
    setSwitching(true);
    try {
      const content = await loadContent(lang);
      // Ignore stale responses if the user clicked twice quickly.
      if (latest.current === lang) {
        setState({ lang, t: content });
        writeStorage(STORAGE_KEYS.lang, lang);
      }
    } finally {
      setSwitching(false);
    }
  }, []);

  useEffect(() => {
    applyDocumentLanguage(state.t);
  }, [state.t]);

  const value = useMemo(() => ({ ...state, setLang, switching }), [state, setLang, switching]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
