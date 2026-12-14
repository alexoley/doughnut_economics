/**
 * Build step 3 of 3 (see package.json "build"): turns the client build in dist/
 * into one static HTML file per page and language, plus 404.html, sitemap.xml
 * and robots.txt. Each file already contains the page text, <title>, description,
 * canonical, hreflang, Open Graph, Twitter Card and JSON-LD for that address,
 * which is what search engines and link-preview bots (Telegram, WhatsApp,
 * Facebook, LinkedIn, X, Discord, Slack) read. The browser then hydrates it.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isLocalFallback, resolveSiteUrl } from './site-url.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');

const siteUrl = resolveSiteUrl();
if (isLocalFallback(siteUrl)) {
  console.warn(
    '\n⚠  SITE_URL is not set, so absolute links point to http://localhost:4173.\n' +
      '   On Vercel this is filled in automatically; elsewhere run: SITE_URL=https://your-domain npm run build\n',
  );
}

const ssr = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);
const { CONTENT, LANGS, ROUTES, DEFAULT_LANG, LANG_TAG, localizedPath, buildHead, renderHeadTags } = ssr;

const template = await readFile(join(dist, 'index.html'), 'utf8');
const manifestPath = join(dist, '.vite', 'manifest.json');
const manifest = existsSync(manifestPath) ? JSON.parse(await readFile(manifestPath, 'utf8')) : {};

const PAGE_SOURCES = {
  what: 'src/pages/WhatIsPage.tsx',
  why: 'src/pages/WhyPage.tsx',
  forYou: 'src/pages/ForYouPage.tsx',
  proof: 'src/pages/ProofPage.tsx',
  skeptic: 'src/pages/SkepticPage.tsx',
  act: 'src/pages/ActPage.tsx',
  about: 'src/pages/AboutPage.tsx',
  notFound: 'src/pages/NotFoundPage.tsx',
};

/** <link rel="modulepreload"> for the chunks this page needs before it can hydrate. */
function preloadLinks(lang, pageKey) {
  const files = new Set();
  const visit = (id) => {
    const entry = manifest[id];
    if (!entry || files.has(entry.file)) return;
    files.add(entry.file);
    (entry.imports ?? []).forEach(visit);
  };
  if (PAGE_SOURCES[pageKey]) visit(PAGE_SOURCES[pageKey]);
  visit(`src/content/${lang}.ts`);
  const already = new Set([...template.matchAll(/(?:src|href)="\/([^"]+\.js)"/g)].map((m) => m[1]));
  return [...files]
    .filter((f) => !already.has(f))
    .map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`)
    .join('\n    ');
}

/**
 * The heading font for scripts Manrope doesn't cover, preloaded only on pages in that
 * language, so the largest text paints in the right face without waiting for CSS.
 */
const FONT_PRELOADS = {
  ar: ['noto-sans-arabic-arabic-800-normal'],
  hi: ['noto-sans-devanagari-devanagari-700-normal'],
  bn: ['noto-sans-bengali-bengali-700-normal'],
};
const assetFiles = await readdir(join(dist, 'assets'));
function fontPreloads(lang) {
  return (FONT_PRELOADS[lang] ?? [])
    .map((prefix) => assetFiles.find((f) => f.startsWith(`${prefix}-`) && f.endsWith('.woff2')))
    .filter(Boolean)
    .map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${f}">`)
    .join('\n    ');
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Shown only when JavaScript is off: undo the entrance animations' starting state. */
const NOSCRIPT_STYLE =
  '<noscript><style>[style^="opacity:0"]{opacity:1!important;transform:none!important}</style></noscript>';

function fillTemplate({ lang, head, appHtml, pageKey }) {
  const content = CONTENT[lang];
  const headHtml = [`<title>${escapeHtml(head.title)}</title>`, renderHeadTags(head), fontPreloads(lang), preloadLinks(lang, pageKey), NOSCRIPT_STYLE]
    .filter(Boolean)
    .join('\n    ');
  let html = template
    .replace(/<html lang="[^"]*">/, `<html lang="${content.meta.htmlLang}" dir="${content.meta.dir}">`)
    .replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, headHtml)
    .replace(/\s*<!--noscript:start-->[\s\S]*?<!--noscript:end-->/, '')
    .replace('<div id="root"></div>', `<div id="root" data-lang="${lang}">${appHtml}</div>`);
  if (!html.includes(`data-lang="${lang}"`)) throw new Error('Template is missing <div id="root"></div>');
  // The page text must sit inside <main> as plain HTML, not in a hidden Suspense segment.
  if (/<div hidden id="S:|<!--\$\?-->/.test(appHtml)) {
    throw new Error(`Prerendered ${lang}/${pageKey} has an outlined Suspense boundary: its text is hidden from crawlers`);
  }
  return html;
}

async function writePage(relPath, html) {
  const file = join(dist, relPath);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

const written = [];
for (const lang of LANGS) {
  for (const route of ROUTES) {
    const path = localizedPath(lang, route.key);
    const appHtml = await ssr.renderApp(path, lang);
    const head = buildHead(CONTENT[lang], lang, route.key, siteUrl);
    await writePage(join(path, 'index.html'), fillTemplate({ lang, head, appHtml, pageKey: route.key }));
    written.push(path);
  }
}

// One 404 page for every unknown address. Vercel (and most static hosts) serve it
// with a real 404 status. It is English; the app switches to the address's language.
{
  const appHtml = await ssr.renderApp('/404/', DEFAULT_LANG);
  const head = buildHead(CONTENT[DEFAULT_LANG], DEFAULT_LANG, null, siteUrl);
  await writePage('404.html', fillTemplate({ lang: DEFAULT_LANG, head, appHtml, pageKey: 'notFound' }));
}

// sitemap.xml: every indexable page, each with its full set of language versions.
const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const urls = [];
for (const route of ROUTES) {
  const links = [
    ...LANGS.map((l) => ({ hreflang: LANG_TAG[l], href: siteUrl + localizedPath(l, route.key) })),
    { hreflang: 'x-default', href: siteUrl + localizedPath(DEFAULT_LANG, route.key) },
  ];
  for (const lang of LANGS) {
    urls.push(
      `  <url>\n    <loc>${xmlEscape(siteUrl + localizedPath(lang, route.key))}</loc>\n` +
        links.map((l) => `    <xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${xmlEscape(l.href)}"/>`).join('\n') +
        '\n  </url>',
    );
  }
}
await writeFile(
  join(dist, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    urls.join('\n') +
    '\n</urlset>\n',
);

await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);

// The client entry index.html is replaced by the prerendered English home page.
await rm(join(dist, '.vite'), { recursive: true, force: true });
await rm(ssrDir, { recursive: true, force: true });

console.log(`Prerendered ${written.length} pages + 404.html, sitemap.xml (${urls.length} URLs), robots.txt for ${siteUrl}`);
