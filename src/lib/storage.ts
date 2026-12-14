/**
 * localStorage can throw (private mode, disabled storage, sandboxed iframes).
 * Every access goes through these helpers so the site never crashes on it.
 */
export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — preference simply won't persist */
  }
}

export function readJson<T>(key: string, fallback: T): T {
  const raw = readStorage(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const STORAGE_KEYS = {
  lang: 'doughnut.lang',
  theme: 'doughnut.theme',
  simple: 'doughnut.simple',
  objections: 'doughnut.objections',
} as const;
