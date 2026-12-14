import { LANGS, type Content, type Lang, type RouteKey } from '../content/types';
import { DEFAULT_LANG, localizedPath } from '../data/routes';
import { LANG_TAG, OG_LOCALE } from '../i18n/locales';

/**
 * One place for every page's metadata. The build-time prerender writes it into
 * static HTML (what search engines and link-preview bots read), and the app
 * re-applies the same data after client-side navigation, so the two never drift.
 */

export const OG_IMAGE = { width: 1200, height: 630, type: 'image/jpeg' } as const;
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;

/** Wikipedia article for the concept the whole site is about (schema.org "about"). */
const ABOUT_SAME_AS = ['https://en.wikipedia.org/wiki/Doughnut_(economic_model)'];

export interface HeadData {
  lang: Lang;
  /** null for the 404 page. */
  key: RouteKey | null;
  title: string;
  description: string;
  /** Absolute URL; empty when the site URL is unknown (embedded preview builds). */
  canonical: string;
  noindex: boolean;
  alternates: Array<{ hreflang: string; href: string }>;
  siteName: string;
  ogLocale: string;
  ogLocaleAlternates: string[];
  ogImage: string;
  ogImageAlt: string;
  jsonLd: Record<string, unknown> | null;
}

export function pageTitle(t: Content, key: RouteKey): string {
  if (key === 'home') return t.pageTitles.home;
  const full = `${t.pageTitles[key]} — ${t.meta.siteName}`;
  return full.length <= TITLE_MAX ? full : t.pageTitles[key];
}

export function ogImagePath(lang: Lang, key: RouteKey): string {
  return `/og/${lang}/${key}.jpg`;
}

export function buildHead(t: Content, lang: Lang, key: RouteKey | null, siteUrl: string): HeadData {
  const base = siteUrl.replace(/\/+$/, '');
  const abs = (path: string) => (base ? `${base}${path}` : '');

  if (key === null) {
    return {
      lang,
      key,
      title: `${t.ui.notFoundTitle} — ${t.meta.siteName}`,
      description: t.ui.notFoundText,
      canonical: '',
      noindex: true,
      alternates: [],
      siteName: t.meta.siteName,
      ogLocale: OG_LOCALE[lang],
      ogLocaleAlternates: [],
      ogImage: '',
      ogImageAlt: '',
      jsonLd: null,
    };
  }

  const title = pageTitle(t, key);
  const description = t.pageDescriptions[key];
  const canonical = abs(localizedPath(lang, key));
  const ogImage = abs(ogImagePath(lang, key));
  const ogImageAlt = key === 'home' ? `${t.meta.siteName}: ${t.home.heroLineA} ${t.home.heroLineB}` : `${t.pageTitles[key]} — ${t.meta.siteName}`;
  const alternates = base
    ? [
        ...LANGS.map((l) => ({ hreflang: LANG_TAG[l], href: abs(localizedPath(l, key)) })),
        { hreflang: 'x-default', href: abs(localizedPath(DEFAULT_LANG, key)) },
      ]
    : [];

  const homeUrl = abs(localizedPath(lang, 'home'));
  const jsonLd = base
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${homeUrl}#website`,
            url: homeUrl,
            name: t.meta.siteName,
            inLanguage: LANG_TAG[lang],
          },
          {
            '@type': 'WebPage',
            '@id': `${canonical}#webpage`,
            url: canonical,
            name: title,
            description,
            inLanguage: LANG_TAG[lang],
            isPartOf: { '@id': `${homeUrl}#website` },
            about: { '@type': 'Thing', name: 'Doughnut economics', sameAs: ABOUT_SAME_AS },
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: ogImage,
              width: OG_IMAGE.width,
              height: OG_IMAGE.height,
            },
          },
        ],
      }
    : null;

  return {
    lang,
    key,
    title,
    description,
    canonical,
    noindex: false,
    alternates,
    siteName: t.meta.siteName,
    ogLocale: OG_LOCALE[lang],
    ogLocaleAlternates: LANGS.filter((l) => l !== lang).map((l) => OG_LOCALE[l]),
    ogImage,
    ogImageAlt,
    jsonLd,
  };
}

function attr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** The managed <head> tags (everything except <title>), as HTML. */
export function renderHeadTags(h: HeadData): string {
  const tags: string[] = [`<meta name="description" content="${attr(h.description)}">`];
  if (h.noindex) tags.push('<meta name="robots" content="noindex">');
  if (h.canonical) tags.push(`<link rel="canonical" href="${attr(h.canonical)}">`);
  for (const a of h.alternates) tags.push(`<link rel="alternate" hreflang="${a.hreflang}" href="${attr(a.href)}">`);
  if (!h.noindex) {
    tags.push(
      '<meta property="og:type" content="website">',
      `<meta property="og:site_name" content="${attr(h.siteName)}">`,
      `<meta property="og:title" content="${attr(h.title)}">`,
      `<meta property="og:description" content="${attr(h.description)}">`,
      `<meta property="og:locale" content="${h.ogLocale}">`,
      ...h.ogLocaleAlternates.map((l) => `<meta property="og:locale:alternate" content="${l}">`),
    );
    if (h.canonical) tags.push(`<meta property="og:url" content="${attr(h.canonical)}">`);
    if (h.ogImage) {
      tags.push(
        `<meta property="og:image" content="${attr(h.ogImage)}">`,
        `<meta property="og:image:secure_url" content="${attr(h.ogImage)}">`,
        `<meta property="og:image:type" content="${OG_IMAGE.type}">`,
        `<meta property="og:image:width" content="${OG_IMAGE.width}">`,
        `<meta property="og:image:height" content="${OG_IMAGE.height}">`,
        `<meta property="og:image:alt" content="${attr(h.ogImageAlt)}">`,
      );
    }
    tags.push(
      '<meta name="twitter:card" content="summary_large_image">',
      `<meta name="twitter:title" content="${attr(h.title)}">`,
      `<meta name="twitter:description" content="${attr(h.description)}">`,
    );
    if (h.ogImage) {
      tags.push(
        `<meta name="twitter:image" content="${attr(h.ogImage)}">`,
        `<meta name="twitter:image:alt" content="${attr(h.ogImageAlt)}">`,
      );
    }
  }
  if (h.jsonLd) {
    // "<" is escaped so no string inside the data can close the script element.
    tags.push(`<script type="application/ld+json">${JSON.stringify(h.jsonLd).replace(/</g, '\\u003c')}</script>`);
  }
  return tags.join('\n    ');
}

/** Selector for every tag renderHeadTags() can emit, so the client can swap them. */
export const MANAGED_HEAD_SELECTOR = [
  'meta[name="description"]',
  'meta[name="robots"]',
  'link[rel="canonical"]',
  'link[rel="alternate"][hreflang]',
  'meta[property^="og:"]',
  'meta[name^="twitter:"]',
  'script[type="application/ld+json"]',
].join(',');
