/**
 * QR codes for the footer: one per language, each opening the site's home page
 * in that language (English at the root, the others under /uk/, /ru/ …).
 * Writes public/qr/<lang>.svg (shown on the page) and public/qr/<lang>.png
 * (888 px, for slides and print), which are committed, like the link-preview images.
 * Re-run after changing the address or the languages:  npm run qr
 * src/content/qr.test.ts fails if the files no longer match the site's routes.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { QR_ORIGIN, qrMatrix, qrPng, qrSvg, qrUrl } from './qr-encode.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'qr');
const LANGS = ['uk', 'en', 'zh', 'hi', 'es', 'ar', 'fr', 'bn', 'pt', 'ru', 'id'];

await mkdir(out, { recursive: true });
for (const lang of LANGS) {
  const url = qrUrl(lang);
  const m = qrMatrix(url, 'M');
  await writeFile(join(out, `${lang}.svg`), qrSvg(m));
  await writeFile(join(out, `${lang}.png`), qrPng(m));
  console.log(`${lang}: ${url} → version ${m.version}-${m.level}, mask ${m.mask}, ${m.size}×${m.size}`);
}
console.log(`Written to public/qr/ (site: ${QR_ORIGIN}).`);
