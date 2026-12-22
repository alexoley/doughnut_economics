#!/usr/bin/env node
/**
 * Measures the JS budgets on the built site (run after `npm run build`):
 * - first screen: the module scripts and modulepreloads a prerendered page links
 *   before any 3D code is requested (the 3D world is a lazy chunk);
 * - all JS in dist/assets.
 * Sizes are gzip level 9, as most hosts serve them. Exit code 1 when over budget.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = new URL('../dist/', import.meta.url).pathname;
const FIRST_BUDGET = 200 * 1024;
const TOTAL_BUDGET = 800 * 1024;
const gz = (file) => gzipSync(readFileSync(file), { level: 9 }).length;
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

const pages = ['index.html', 'uk/index.html', 'sandbox/index.html', 'proof/index.html', 'act/index.html'];
let worstFirst = 0;
for (const page of pages) {
  const html = readFileSync(join(DIST, page), 'utf8');
  const refs = new Set(
    [...html.matchAll(/<(?:script[^>]*type="module"[^>]*src|link[^>]*rel="modulepreload"[^>]*href)="([^"]+\.js)"/g)].map((m) => m[1]),
  );
  const size = [...refs].reduce((sum, ref) => sum + gz(join(DIST, ref.replace(/^\//, ''))), 0);
  worstFirst = Math.max(worstFirst, size);
  console.log(`first screen  ${page.padEnd(20)} ${String(refs.size).padStart(2)} files  ${kb(size)}`);
}

const assets = readdirSync(join(DIST, 'assets')).filter((f) => f.endsWith('.js'));
const sizes = assets.map((f) => [f, gz(join(DIST, 'assets', f))]).sort((a, b) => b[1] - a[1]);
const total = sizes.reduce((s, [, n]) => s + n, 0);
console.log(`\nall JS        ${assets.length} files  ${kb(total)}`);
for (const [f, n] of sizes.slice(0, 8)) console.log(`  ${f.padEnd(44)} ${kb(n)}`);

const ok = worstFirst <= FIRST_BUDGET && total <= TOTAL_BUDGET;
console.log(`\nbudget: first screen ${kb(worstFirst)} / ${kb(FIRST_BUDGET)}, all JS ${kb(total)} / ${kb(TOTAL_BUDGET)} → ${ok ? 'within' : 'OVER'}`);
process.exit(ok ? 0 : 1);
