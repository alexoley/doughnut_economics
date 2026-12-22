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

/** Returns false when the browser refused (the value then lives only until the page is left). */
export function writeStorage(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    /* storage unavailable — preference simply won't persist */
    return false;
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* storage unavailable — nothing was kept */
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
  skepticPoll: 'doughnut.skepticPoll',
  motion: 'doughnut.motion',
  textSize: 'doughnut.textSize',
  passOn: 'doughnut.passOn',
  finds: 'doughnut.finds',
} as const;
