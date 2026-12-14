import { describe, expect, it } from 'vitest';
import { LANGS } from '../content/types';
import { DEFAULT_LANG, ROUTES, localizedPath, parsePath } from '../data/routes';
import { CONTENT } from '../test/render';
import { DESCRIPTION_MAX, TITLE_MAX, buildHead, renderHeadTags } from './head';

const SITE = 'https://doughnut.example.org';

describe('addresses', () => {
  it('give every page in every language its own address that parses back to it', () => {
    const seen = new Set<string>();
    for (const lang of LANGS) {
      for (const r of ROUTES) {
        const path = localizedPath(lang, r.key);
        expect(path.endsWith('/')).toBe(true);
        expect(path.startsWith(lang === DEFAULT_LANG ? '/' : `/${lang}/`)).toBe(true);
        expect(parsePath(path)).toEqual({ lang, key: r.key });
        seen.add(path);
      }
    }
    expect(seen.size).toBe(LANGS.length * ROUTES.length);
  });

  it('treat unknown pages, unknown prefixes and /en/ as not found', () => {
    expect(parsePath('/nope/').key).toBeNull();
    expect(parsePath('/xx/proof/').key).toBeNull();
    expect(parsePath('/uk/nope/')).toEqual({ lang: 'uk', key: null });
    expect(parsePath('/en/').key).toBeNull();
    expect(parsePath('/proof/extra/').key).toBeNull();
  });
});

describe('page metadata', () => {
  const heads = LANGS.flatMap((lang) => ROUTES.map((r) => buildHead(CONTENT[lang], lang, r.key, SITE)));

  it('has a unique title of at most 60 characters and a description of at most 160 for every page', () => {
    for (const h of heads) {
      expect(h.title.length, h.title).toBeLessThanOrEqual(TITLE_MAX);
      expect(h.description.length, h.description).toBeLessThanOrEqual(DESCRIPTION_MAX);
      expect(h.description.length).toBeGreaterThan(20); // Chinese packs a full sentence into ~40 characters
    }
    expect(new Set(heads.map((h) => h.title)).size).toBe(heads.length);
    expect(new Set(heads.map((h) => h.description)).size).toBe(heads.length);
  });

  it('points canonical, og:url and the image at absolute addresses of the same page', () => {
    for (const h of heads) {
      const path = localizedPath(h.lang, h.key!);
      expect(h.canonical).toBe(`${SITE}${path}`);
      expect(h.ogImage).toBe(`${SITE}/og/${h.lang}/${h.key}.jpg`);
      const html = renderHeadTags(h);
      expect(html).toContain(`<link rel="canonical" href="${SITE}${path}">`);
      expect(html).toContain(`<meta property="og:url" content="${SITE}${path}">`);
      expect(html).toContain('<meta name="twitter:card" content="summary_large_image">');
      expect(html).toContain('<meta property="og:image:width" content="1200">');
    }
  });

  it('lists every language version, itself and x-default (English) in hreflang', () => {
    for (const h of heads) {
      expect(h.alternates).toHaveLength(LANGS.length + 1);
      expect(h.alternates.map((a) => a.href)).toContain(h.canonical);
      const xDefault = h.alternates.find((a) => a.hreflang === 'x-default');
      expect(xDefault?.href).toBe(`${SITE}${localizedPath('en', h.key!)}`);
    }
  });

  it('writes valid JSON-LD that names the page and the site in the page language', () => {
    const h = buildHead(CONTENT.uk, 'uk', 'proof', SITE);
    const html = renderHeadTags(h);
    const json = html.match(/<script type="application\/ld\+json">(.*)<\/script>/)?.[1];
    const data = JSON.parse(json!.replace(/\\u003c/g, '<'));
    const [site, page] = data['@graph'];
    expect(site['@type']).toBe('WebSite');
    expect(site.url).toBe(`${SITE}/uk/`);
    expect(page['@type']).toBe('WebPage');
    expect(page.url).toBe(`${SITE}/uk/proof/`);
    expect(page.inLanguage).toBe('uk');
  });

  it('marks the 404 page noindex and gives it no canonical or preview tags', () => {
    const html = renderHeadTags(buildHead(CONTENT.en, 'en', null, SITE));
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).not.toContain('canonical');
    expect(html).not.toContain('og:');
    expect(html).not.toContain('ld+json');
  });

  it('escapes quotes and angle brackets in attribute values', () => {
    const t = { ...CONTENT.en, pageDescriptions: { ...CONTENT.en.pageDescriptions, about: 'A "quoted" <b>text</b> & more, long enough to pass.' } };
    const html = renderHeadTags(buildHead(t, 'en', 'about', SITE));
    expect(html).toContain('content="A &quot;quoted&quot; &lt;b&gt;text&lt;/b&gt; &amp; more, long enough to pass."');
  });
});
