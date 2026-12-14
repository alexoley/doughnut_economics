/**
 * Link-preview images: one 1200×630 JPEG per page and language, written to
 * public/og/<lang>/<page>.jpg and committed, so the build itself needs no browser.
 * Re-run after changing page titles:  npm run og
 *
 * Needs Google Chrome or Chromium installed (set CHROME_PATH if it is not found)
 * and Node 22.18+ (it reads the TypeScript content files directly).
 *
 * Layout rules for messengers: everything that matters sits in the central
 * 630 px, because some apps crop previews to a square; no e-mail or phone.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['uk', 'en', 'zh', 'hi', 'es', 'ar', 'fr', 'bn', 'pt', 'ru', 'id'];
const KEYS = ['home', 'what', 'why', 'forYou', 'proof', 'skeptic', 'act', 'about'];

const fontFile = (pkg, file) => join(root, 'node_modules', '@fontsource', pkg, 'files', file);
async function face(family, pkg, file, weight) {
  const data = await readFile(fontFile(pkg, file));
  return `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${data.toString('base64')}) format('woff2');}`;
}

const FONT_CSS = (
  await Promise.all([
    face('Manrope', 'manrope', 'manrope-latin-700-normal.woff2', 700),
    face('Manrope', 'manrope', 'manrope-latin-800-normal.woff2', 800),
    face('Manrope', 'manrope', 'manrope-cyrillic-700-normal.woff2', 700),
    face('Manrope', 'manrope', 'manrope-cyrillic-800-normal.woff2', 800),
    face('Noto Sans Devanagari', 'noto-sans-devanagari', 'noto-sans-devanagari-devanagari-700-normal.woff2', 700),
    face('Noto Sans Devanagari', 'noto-sans-devanagari', 'noto-sans-devanagari-devanagari-800-normal.woff2', 800),
    face('Noto Sans Bengali', 'noto-sans-bengali', 'noto-sans-bengali-bengali-700-normal.woff2', 700),
    face('Noto Sans Bengali', 'noto-sans-bengali', 'noto-sans-bengali-bengali-800-normal.woff2', 800),
    face('Noto Sans Arabic', 'noto-sans-arabic', 'noto-sans-arabic-arabic-700-normal.woff2', 700),
    face('Noto Sans Arabic', 'noto-sans-arabic', 'noto-sans-arabic-arabic-800-normal.woff2', 800),
  ])
).join('\n');

const FAMILY = {
  zh: "'Manrope','Noto Sans CJK SC','PingFang SC','Microsoft YaHei',sans-serif",
  hi: "'Manrope','Noto Sans Devanagari',sans-serif",
  bn: "'Manrope','Noto Sans Bengali',sans-serif",
  ar: "'Noto Sans Arabic','Manrope',sans-serif",
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Decorative doughnut: sand hole edge, green dough, blue ceiling ring. */
function ring(cx, cy, r) {
  return `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#3fae8a" stroke-width="${r * 0.42}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.79 - 2}" fill="none" stroke="#d9bf86" stroke-width="6"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 1.21 + 6}" fill="none" stroke="#1d4e89" stroke-width="5"/>`;
}

function html(lang, key, t) {
  const title = key === 'home' ? `${t.home.heroLineA} ${t.home.heroLineB}` : t.pageTitles[key];
  const dir = t.meta.dir;
  return `<!doctype html><html lang="${t.meta.htmlLang}" dir="${dir}"><head><meta charset="utf-8"><style>
${FONT_CSS}
*{margin:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden;background:#f3f8f5;color:#0f2740}
body{font-family:${FAMILY[lang] ?? "'Manrope',sans-serif"};position:relative}
svg.bg{position:absolute;inset:0}
.col{position:absolute;left:300px;width:600px;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:26px;padding:40px 0}
.name{display:flex;align-items:center;gap:14px;font-weight:800;font-size:30px;color:#176c52}
h1{font-weight:800;font-size:78px;line-height:1.14;letter-spacing:${['zh', 'hi', 'bn', 'ar'].includes(lang) ? '0' : '-0.02em'};padding-bottom:6px;text-wrap:balance}
</style></head><body>
<svg class="bg" viewBox="0 0 1200 630" aria-hidden="true">${ring(40, 330, 190)}${ring(1160, 300, 190)}</svg>
<div class="col">
  <div class="name"><svg width="46" height="46" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="none" stroke="#3fae8a" stroke-width="7"/><circle cx="16" cy="16" r="15" fill="none" stroke="#1d4e89" stroke-width="1.5"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#d9bf86" stroke-width="1.5"/></svg><span>${esc(t.meta.siteName)}</span></div>
  <h1>${esc(title)}</h1>
</div>
</body></html>`;
}

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const candidates = [
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ];
  return candidates.find((p) => existsSync(p));
}

const executablePath = findChrome();
if (!executablePath) {
  console.error('Chrome not found. Set CHROME_PATH to your Chrome or Chromium binary.');
  process.exit(1);
}

const browser = await chromium.launch({ executablePath });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
let count = 0;
for (const lang of LANGS) {
  const t = (await import(join(root, 'src', 'content', `${lang}.ts`))).default;
  const outDir = join(root, 'public', 'og', lang);
  await mkdir(outDir, { recursive: true });
  for (const key of KEYS) {
    await page.setContent(html(lang, key, t), { waitUntil: 'load' });
    // Once the real fonts are in, shrink long titles until they fit the central column.
    await page.evaluate(async () => {
      await document.fonts.ready;
      const h = document.querySelector('h1');
      let size = 78;
      while ((h.scrollHeight > 420 || h.scrollWidth > 600) && size > 30) {
        size -= 2;
        h.style.fontSize = `${size}px`;
      }
    });
    await page.screenshot({ path: join(outDir, `${key}.jpg`), type: 'jpeg', quality: 86 });
    count++;
  }
}
await browser.close();
console.log(`Wrote ${count} preview images to public/og/`);
