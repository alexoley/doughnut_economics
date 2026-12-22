import { LANGS, type Lang, type RouteKey } from '../content/types';

export interface RouteDef {
  key: RouteKey;
  /** URL segment after the language prefix; empty for the home page. */
  slug: string;
}

/** Route table. Order defines navigation order and the "next page" link. */
export const ROUTES: RouteDef[] = [
  { key: 'home', slug: '' },
  { key: 'what', slug: 'what-is-doughnut' },
  { key: 'why', slug: 'why-it-matters' },
  { key: 'forYou', slug: 'for-you' },
  { key: 'sandbox', slug: 'sandbox' },
  { key: 'count', slug: 'how-to-count' },
  { key: 'proof', slug: 'proof' },
  { key: 'skeptic', slug: 'skeptic' },
  { key: 'act', slug: 'act' },
  { key: 'about', slug: 'about' },
];

/**
 * English lives at the site root and is the x-default for search engines;
 * every other language gets its own prefix: /uk/, /ru/, /zh/ …
 */
export const DEFAULT_LANG: Lang = 'en';

/** Path of a page in a language. Always ends with "/", the site's one URL format. */
export function localizedPath(lang: Lang, key: RouteKey): string {
  const slug = ROUTES.find((r) => r.key === key)?.slug ?? '';
  const prefix = lang === DEFAULT_LANG ? '' : `/${lang}`;
  return slug ? `${prefix}/${slug}/` : `${prefix}/`;
}

export function isLang(value: string | null | undefined): value is Lang {
  return !!value && (LANGS as string[]).includes(value);
}

/**
 * Language and page for a pathname. `key` is null for unknown pages,
 * including a prefix that is not one of our languages (or "/en/", which lives at "/").
 */
export function parsePath(pathname: string): { lang: Lang; key: RouteKey | null } {
  const parts = pathname.split('/').filter(Boolean);
  let lang: Lang = DEFAULT_LANG;
  if (parts.length && isLang(parts[0]) && parts[0] !== DEFAULT_LANG) lang = parts.shift() as Lang;
  if (parts.length > 1) return { lang, key: null };
  const route = ROUTES.find((r) => r.slug === (parts[0] ?? ''));
  return { lang, key: route?.key ?? null };
}

export function nextRoute(key: RouteKey): RouteDef | undefined {
  const i = ROUTES.findIndex((r) => r.key === key);
  return i >= 0 && i < ROUTES.length - 1 ? ROUTES[i + 1] : undefined;
}
