import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { STORAGE_KEYS, readStorage, writeStorage } from '../lib/storage';

export type ThemeChoice = 'light' | 'dark' | 'system';

interface SettingsValue {
  theme: ThemeChoice;
  resolvedTheme: 'light' | 'dark';
  setTheme: (t: ThemeChoice) => void;
  simplified: boolean;
  setSimplified: (on: boolean) => void;
  /** True when the OS asks for less motion OR simplified mode is on. */
  reducedMotion: boolean;
}

const SettingsContext = createContext<SettingsValue | null>(null);

function media(query: string): MediaQueryList | null {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(query) : null;
}

/** Layout effect in the browser (runs before paint), plain effect on the server. */
const useBrowserLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/*
 * Every value that depends on the browser (saved choices, media queries, the host's
 * data-theme) starts from the same default the prerendered HTML was made with, then
 * is read in a layout effect. Hydration therefore matches the server HTML exactly,
 * and the real values apply before the first paint. The theme and simplified-mode
 * classes on <html> are already set by the inline script in index.html.
 */
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useBrowserLayoutEffect(() => {
    const mq = media(query);
    if (!mq) return;
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [query]);
  return matches;
}

function readTheme(): ThemeChoice {
  const saved = readStorage(STORAGE_KEYS.theme);
  return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
}

/** Some hosts (e.g. embedding frames) set data-theme="dark|light" on <html>; honour it as the "system" theme. */
function useHostTheme(): 'dark' | 'light' | null {
  const read = (): 'dark' | 'light' | null => {
    const v = typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') : null;
    return v === 'dark' || v === 'light' ? v : null;
  };
  const [host, setHost] = useState<'dark' | 'light' | null>(null);
  useBrowserLayoutEffect(() => {
    setHost(read());
    if (typeof MutationObserver === 'undefined') return;
    const mo = new MutationObserver(() => setHost(read()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  return host;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeChoice>('system');
  const [simplified, setSimplifiedState] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  const systemReduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const hostTheme = useHostTheme();

  const resolvedTheme = theme === 'system' ? (hostTheme ?? (systemDark ? 'dark' : 'light')) : theme;
  const reducedMotion = systemReduced || simplified;

  useBrowserLayoutEffect(() => {
    setThemeState(readTheme());
    setSimplifiedState(readStorage(STORAGE_KEYS.simple) === '1');
    setLoaded(true);
  }, []);

  useBrowserLayoutEffect(() => {
    // Until saved choices are read, leave the classes the inline script set.
    if (!loaded) return;
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.classList.toggle('simple', simplified);
    root.classList.toggle('reduce-motion', reducedMotion);
  }, [loaded, resolvedTheme, simplified, reducedMotion]);

  const setTheme = useCallback((t: ThemeChoice) => {
    setThemeState(t);
    writeStorage(STORAGE_KEYS.theme, t);
  }, []);

  const setSimplified = useCallback((on: boolean) => {
    setSimplifiedState(on);
    writeStorage(STORAGE_KEYS.simple, on ? '1' : '0');
  }, []);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, simplified, setSimplified, reducedMotion }),
    [theme, resolvedTheme, setTheme, simplified, setSimplified, reducedMotion],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
