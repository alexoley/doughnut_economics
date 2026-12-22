#!/usr/bin/env node
/**
 * Browser checks on the built site. Needs the preview server (`npm run build && npm run preview`,
 * http://localhost:4173, or BASE=...). Uses playwright-core with the installed Google Chrome
 * (CHROME_PATH to override) and axe-core. Writes a JSON report to qa/report-<mode>.json.
 *
 *   node scripts/qa.mjs axe      axe (WCAG 2.0–2.2 A/AA rules) on every route, 11 languages, light + dark for en/uk/ru/ar
 *   node scripts/qa.mjs width    no horizontal scrolling at 320 px on every page
 *   node scripts/qa.mjs header   320–2560 px, 11 languages: logo, name, links and buttons never overlap
 *   node scripts/qa.mjs nojs     JavaScript off: every page shows its h1 and main text
 *   node scripts/qa.mjs motion   reduced motion: no running animations, the world is still
 *   node scripts/qa.mjs keys     the games and interactives work with the keyboard alone
 *   node scripts/qa.mjs vitals   lab LCP / CLS / INP / TBT with mobile CPU (4×) and network throttling
 *   node scripts/qa.mjs shots    screenshots: 375 / 768 / 1440 px, light and dark, each graphics level
 */
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { chromium } from 'playwright-core';

const BASE = process.env.BASE ?? 'http://localhost:4173';
const OUT = new URL('../qa/', import.meta.url).pathname;
const LANGS = ['en', 'uk', 'ru', 'ar', 'zh', 'hi', 'es', 'fr', 'bn', 'pt', 'id'];
const SLUGS = { home: '', what: 'what-is-doughnut', why: 'why-it-matters', forYou: 'for-you', sandbox: 'sandbox', count: 'how-to-count', proof: 'proof', skeptic: 'skeptic', act: 'act', about: 'about' };
const url = (lang, key, query = '') => `${BASE}/${lang === 'en' ? '' : `${lang}/`}${SLUGS[key] ? `${SLUGS[key]}/` : ''}${query}`;

mkdirSync(OUT, { recursive: true });
const mode = process.argv[2] ?? 'axe';

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome',
  headless: true,
  // Software WebGL2, so the 3D levels can be shown without a GPU.
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
});

async function open(ctx, target) {
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 300)));
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  await page.goto(target, { waitUntil: 'load' });
  // Hydration and lazy chunks: wait until the network is quiet (bounded).
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  return { page, errors };
}

const report = { mode, base: BASE, when: new Date().toISOString(), results: [] };
const save = () => writeFileSync(`${OUT}report-${mode}${process.env.WIDTH ? `-${process.env.WIDTH}` : ''}.json`, JSON.stringify(report, null, 2));

if (mode === 'axe') {
  const runs = [];
  for (const lang of LANGS) for (const key of Object.keys(SLUGS)) runs.push([lang, key, 'light']);
  for (const lang of ['en', 'uk', 'ru', 'ar']) for (const key of Object.keys(SLUGS)) runs.push([lang, key, 'dark']);
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme });
    for (const [lang, key] of runs.filter((r) => r[2] === theme)) {
      const { page, errors } = await open(ctx, url(lang, key, '?graphics=light'));
      const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const violations = res.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        count: v.nodes.length,
        targets: v.nodes.slice(0, 4).map((n) => `${n.target.join(' ')} — ${n.failureSummary?.split('\n').slice(1, 2).join(' ').trim()}`),
      }));
      report.results.push({ lang, key, theme, violations, errors });
      console.log(`${theme} ${lang} ${key}: ${violations.length ? violations.map((v) => `${v.id}×${v.count}`).join(', ') : 'ok'}${errors.length ? ` | console errors: ${errors.length}` : ''}`);
      await page.close();
      save();
    }
    await ctx.close();
  }
}

if (mode === 'width') {
  // WIDTH=640 ZOOM=2 is a 1280 px window at 200% zoom; the default 320 px is WCAG reflow (1280 px at 400%).
  const width = Number(process.env.WIDTH ?? 320);
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, deviceScaleFactor: Number(process.env.ZOOM ?? 1) });
  for (const lang of process.env.ONLY ? process.env.ONLY.split(',') : LANGS)
    for (const key of Object.keys(SLUGS)) {
      const { page } = await open(ctx, url(lang, key, '?graphics=light'));
      const r = await page.evaluate(() => {
        const cw = document.documentElement.clientWidth;
        const wide = [...document.querySelectorAll('body *')]
          .filter((e) => {
            const b = e.getBoundingClientRect();
            if (b.width === 0 || b.right <= cw + 1) return false;
            // Inside a scroll container (tables) or a decorative world stage: allowed.
            for (let p = e.parentElement; p; p = p.parentElement) {
              const s = getComputedStyle(p);
              if (/(auto|scroll|hidden|clip)/.test(s.overflowX) && p !== document.body && p !== document.documentElement) return false;
            }
            return true;
          })
          .slice(0, 5)
          .map((e) => `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ').slice(0, 3).join('.')}`);
        return { scroll: document.documentElement.scrollWidth - cw, wide };
      });
      report.results.push({ lang, key, ...r });
      if (r.scroll > 0 || r.wide.length) console.log(`${lang} ${key}: +${r.scroll}px ${r.wide.join(' | ')}`);
      await page.close();
    }
  const bad = report.results.filter((r) => r.scroll > 0);
  console.log(`${width} px: ${report.results.length} pages, ${bad.length} with horizontal scrolling`);
  save();
}

if (mode === 'header') {
  // The header row at desktop widths in every language: the logo, the name, the row of links
  // and the buttons never overlap, the name is not cut short while the links are shown, and
  // nothing scrolls sideways. Phones (the logo next to four buttons), both sides of the 360 px and
  // 112rem (1792 px) switches, and common screens.
  const widths = (process.env.WIDTHS ?? '320,340,359,360,375,414,431,768,1024,1280,1440,1536,1680,1791,1792,1844,1920,2560').split(',').map(Number);
  for (const width of widths) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    for (const lang of process.env.ONLY ? process.env.ONLY.split(',') : LANGS) {
      const { page, errors } = await open(ctx, url(lang, 'what', '?graphics=light'));
      await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(() => {
        const h = document.querySelector('header');
        const brand = h.querySelector('a');
        const logo = brand.querySelector('svg');
        const name = brand.querySelector('span');
        const nav = h.querySelector('nav');
        const buttons = nav.nextElementSibling;
        const box = (el) => el.getBoundingClientRect();
        // Direction-free: two boxes are apart when they share no horizontal stretch.
        const apart = (a, b) => Math.max(a.left, b.left) >= Math.min(a.right, b.right);
        const links = getComputedStyle(nav).display !== 'none';
        const problems = [];
        if (links) {
          if (!apart(box(logo), box(nav))) problems.push('logo under the links');
          if (!apart(box(name), box(nav))) problems.push('name under the links');
          if (!apart(box(nav), box(buttons))) problems.push('links under the buttons');
          if (name.scrollWidth > name.clientWidth + 1) problems.push('name cut short');
        } else {
          if (!apart(box(logo), box(buttons))) problems.push('logo under the buttons');
          if (!apart(box(brand), box(buttons))) problems.push('name under the buttons');
        }
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth) problems.push('sideways scrolling');
        return { links, problems };
      });
      report.results.push({ width, lang, ...r, errors });
      if (r.problems.length || errors.length) console.log(`${width} ${lang}: ${[...r.problems, ...errors].join(' | ')}`);
      await page.close();
    }
    await ctx.close();
  }
  const bad = report.results.filter((r) => r.problems.length || r.errors.length);
  const withLinks = [...new Set(report.results.filter((r) => r.links).map((r) => r.width))];
  console.log(`header: ${report.results.length} checks (${widths.length} widths × ${report.results.length / widths.length} languages), ${bad.length} with problems; row of links shown at ${withLinks.join(', ') || 'no width'} px`);
  save();
}

if (mode === 'nojs') {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  for (const lang of ['en', 'uk', 'ru'])
    for (const key of Object.keys(SLUGS)) {
      const page = await ctx.newPage();
      await page.goto(url(lang, key), { waitUntil: 'load' });
      const r = await page.evaluate(() => {
        const main = document.querySelector('main');
        const h1 = document.querySelector('h1');
        const hidden = [...document.querySelectorAll('main h2')].filter((h) => Number(getComputedStyle(h.parentElement).opacity) < 0.99).length;
        return { h1: h1?.textContent?.trim().slice(0, 80), words: (main?.innerText ?? '').split(/\s+/).filter(Boolean).length, hiddenHeadings: hidden };
      });
      report.results.push({ lang, key, ...r });
      console.log(`${lang} ${key}: h1 “${r.h1}”, ${r.words} words visible${r.hiddenHeadings ? `, ${r.hiddenHeadings} faded headings` : ''}`);
      await page.close();
    }
  save();
}

if (mode === 'motion') {
  const ctx = await browser.newContext({ reducedMotion: process.env.MOTION ?? 'reduce', viewport: { width: 1280, height: 900 } });
  for (const key of ['home', 'what', 'why', 'sandbox', 'act']) {
    const { page, errors } = await open(ctx, url('en', key, '?debug=world&graphics=standard'));
    await page.waitForTimeout(1500);
    await page.mouse.wheel(0, 1200);
    await page.waitForTimeout(800);
    const r = await page.evaluate(() => {
      const w = window.__world?.useWorld?.getState?.();
      const running = document.getAnimations().filter((a) => a.playState === 'running' && Number(a.effect?.getTiming().duration) > 50 && a.effect?.getTiming().iterations !== 1);
      return { storeReduced: w?.reducedMotion, level: w ? [w.graphicsChoice, w.failed] : null, runningLoops: running.length };
    });
    // Parallax: sweep the mouse over the page. Parallax is what the pointer drives (the damped pointer,
    // which orbits the camera, and the world's tilt), so that is what is read; the camera's own moves
    // are counted frame by frame below. (Reading the camera here mistook a cold page's first frame for parallax.)
    const look = () =>
      page.evaluate(() => {
        const c = window.__world?.ctl;
        if (!c) return null;
        return [c.pointer.x, c.pointer.y, c.tilt.rotation.x, c.tilt.rotation.z].map((v) => Math.abs(v).toFixed(4));
      });
    const still = await look();
    for (let i = 0; i <= 12; i++) await page.mouse.move(150 + i * 80, 150 + i * 50, { steps: 2 });
    await page.waitForTimeout(700);
    const moved = await look();
    const parallax = still !== null && moved !== null && moved.some((v, i) => v !== still[i]);
    // Choose a dimension and celebrate, as the interactives do: no particles may fly and the camera may not glide.
    const motion = await page.evaluate(async () => {
      const w = window.__world;
      if (!w?.ctl) return null;
      const pos = () => w.camera.position.toArray().map((v) => v.toFixed(3)).join(',');
      w.useWorld.getState().select({ kind: 'need', id: 'water' });
      w.useWorld.getState().showFigure('bolt');
      w.useWorld.getState().cheer();
      // And a change of view, as when the page brings another world window into view: without
      // reduced motion the camera flies there (many frames); with it, it cuts (one change).
      const stage = w.ctl.stage;
      w.ctl.setStage({ ...stage, story: false, view: stage.view === 'skeptic' ? 'act' : 'skeptic' }, false);
      // Every frame for 1.2 s: a cut (allowed: a new chapter) is one change, a glide is many.
      const seen = [];
      await new Promise((r) => {
        const t0 = performance.now();
        const f = () => {
          seen.push(pos());
          if (performance.now() - t0 < 1200) requestAnimationFrame(f);
          else r();
        };
        requestAnimationFrame(f);
      });
      const changes = seen.filter((p, i) => i > 0 && p !== seen[i - 1]).length;
      return { particlesFlying: w.ctl.particles.busy, cameraChanges: changes, cameraGlides: changes > 2 };
    });
    report.results.push({ key, ...r, parallax, motion, errors });
    console.log(`${key}: store.reducedMotion=${r.storeReduced}, looping CSS animations=${r.runningLoops}, level=${JSON.stringify(r.level)}, mouse parallax=${parallax}, after select+figure+cheer: ${JSON.stringify(motion)}${errors.length ? `, errors: ${errors.join(' / ')}` : ''}`);
    await page.close();
  }
  save();
}

if (mode === 'keys') {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const tabTo = async (page, test, max = 160) => {
    for (let i = 0; i < max; i++) {
      await page.keyboard.press('Tab');
      if (await page.evaluate(test)) return i + 1;
    }
    return -1;
  };
  const visibleFocus = (page) =>
    page.evaluate(() => {
      const e = document.activeElement;
      if (!e) return false;
      const s = getComputedStyle(e);
      return s.outlineStyle !== 'none' || s.boxShadow !== 'none';
    });
  const checks = [];

  {
    const { page } = await open(ctx, url('en', 'act', '?graphics=light'));
    const tabs = await tabTo(page, () => document.activeElement?.getAttribute('role') === 'application');
    const focus = await visibleFocus(page);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(1500);
    await page.keyboard.up('ArrowRight');
    const status = await page.evaluate(() => document.querySelector('#trim-title')?.closest('section')?.querySelector('[id$="-status"]')?.textContent);
    checks.push({ what: 'trim tab: sea reached by Tab, held → arrow turns the ship', tabs, focus, ok: tabs > 0 && /to the left/.test(status ?? ''), detail: status });
    await page.close();
  }
  {
    const { page } = await open(ctx, url('en', 'sandbox', '?graphics=light'));
    // Native <input type="range">: the slider role is implicit.
    const tabs = await tabTo(page, () => document.activeElement?.type === 'range');
    const before = await page.evaluate(() => document.activeElement?.value);
    await page.keyboard.press('ArrowRight');
    const after = await page.evaluate(() => document.activeElement?.value);
    checks.push({ what: 'sandbox: first lever reached by Tab and moved with →', tabs, focus: await visibleFocus(page), ok: tabs > 0 && before !== after, detail: `${before} → ${after}` });
    await page.close();
  }
  {
    const { page } = await open(ctx, url('en', 'what', '?graphics=light'));
    const tabs = await tabTo(page, () => /^Add next/.test(document.activeElement?.textContent ?? ''));
    await page.keyboard.press('Enter');
    const progress = await page.evaluate(() => document.querySelector('#build-title')?.closest('section')?.textContent?.match(/\d+ of 21 pieces/)?.[0]);
    checks.push({ what: 'build the Doughnut: “Add next” by Tab + Enter', tabs, focus: await visibleFocus(page), ok: progress === '1 of 21 pieces', detail: progress });
    await page.close();
  }
  {
    const { page } = await open(ctx, url('en', 'why', '?graphics=light'));
    const tabs = await tabTo(page, () => document.activeElement?.textContent?.trim() === 'Energy');
    await page.keyboard.press('Enter');
    const card = await page.evaluate(() => document.querySelector('article h3')?.textContent);
    checks.push({ what: 'hole explorer: a need chosen by Tab + Enter', tabs, focus: await visibleFocus(page), ok: card === 'Energy', detail: card });
    await page.close();
  }
  {
    const { page } = await open(ctx, url('en', 'proof', '?graphics=light'));
    const tabs = await tabTo(page, () => document.activeElement?.textContent?.trim() === '2000');
    await page.keyboard.press('Enter');
    const pressed = await page.evaluate(() => document.activeElement?.getAttribute('aria-pressed'));
    const globeTabs = await tabTo(page, () => document.activeElement?.getAttribute('role') === 'application');
    const before = await page.evaluate(() => document.activeElement?.querySelectorAll('path')[2]?.getAttribute('d')?.length);
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(100);
    const after = await page.evaluate(() => document.activeElement?.querySelectorAll('path')[2]?.getAttribute('d')?.length);
    checks.push({ what: 'proof: year switch by keyboard; globe turns with ←', tabs, focus: await visibleFocus(page), ok: pressed === 'true' && globeTabs > 0 && before !== after, detail: `pressed=${pressed}, globe ${before}→${after}` });
    await page.close();
  }
  {
    const { page } = await open(ctx, url('en', 'skeptic', '?graphics=light'));
    const tabs = await tabTo(page, () => /Short answer|Full answer|Show the full answer/i.test(document.activeElement?.textContent ?? '') || document.activeElement?.tagName === 'SUMMARY');
    checks.push({ what: 'skeptic: card controls reachable by Tab', tabs, focus: await visibleFocus(page), ok: tabs > 0 });
    await page.close();
  }
  const text = (page) => page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');
  {
    // The 60-second tour: opens from the keyboard, steps with Next, Escape closes and returns focus.
    const { page } = await open(ctx, url('en', 'home', '?graphics=light'));
    const tabs = await tabTo(page, () => document.activeElement?.textContent?.trim() === 'Get it in 60 seconds');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    const inside = await page.evaluate(() => !!document.activeElement?.closest('dialog[open]'));
    await tabTo(page, () => document.activeElement?.textContent?.trim() === 'Next', 20);
    await page.keyboard.press('Enter');
    const step = await page.evaluate(() => document.querySelector('dialog[open]')?.textContent?.match(/Step \d of \d/)?.[0]);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const back = await text(page);
    const closed = await page.evaluate(() => !document.querySelector('dialog[open]'));
    checks.push({ what: '60 seconds: opens by Enter, Next steps, Esc closes and returns focus', tabs, focus: await visibleFocus(page), ok: tabs > 0 && inside && step === 'Step 2 of 5' && closed && back === 'Get it in 60 seconds', detail: `${step}; focus back on “${back}”` });
    await page.close();
  }
  {
    // Comfort: opens by Enter, the graphics choice changes with arrows, Escape closes and returns focus.
    const { page } = await open(ctx, url('en', 'why', '?graphics=light'));
    const tabs = await tabTo(page, () => document.activeElement?.getAttribute('aria-label') === 'Comfort' || document.activeElement?.textContent?.trim() === 'Comfort');
    await page.keyboard.press('Enter');
    const radioTabs = await tabTo(page, () => document.activeElement?.type === 'radio' && document.activeElement.name.endsWith('-gfx'), 20);
    const before = await page.evaluate(() => document.activeElement?.value);
    await page.keyboard.press('ArrowDown');
    const after = await page.evaluate(() => [document.activeElement?.value, document.activeElement?.checked]);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    const state = await page.evaluate(() => [document.activeElement?.getAttribute('aria-expanded'), document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent?.trim()]);
    checks.push({ what: 'Comfort: opens by Enter, graphics chosen with ↓, Esc closes and returns focus', tabs, focus: await visibleFocus(page), ok: tabs > 0 && radioTabs > 0 && before !== after[0] && after[1] === true && state[0] === 'false', detail: `${before} → ${after[0]}; focus back on “${state[1]}”` });
    await page.close();
  }
  {
    const { page } = await open(ctx, url('en', 'why', '?graphics=light'));
    const tabs = await tabTo(page, () => document.activeElement?.textContent?.trim() === 'Climate change' && document.activeElement?.hasAttribute('aria-pressed'));
    await page.keyboard.press('Enter');
    const pressed = await page.evaluate(() => document.activeElement?.getAttribute('aria-pressed'));
    checks.push({ what: 'ceiling explorer: a boundary chosen by Tab + Enter', tabs, focus: await visibleFocus(page), ok: tabs > 0 && pressed === 'true', detail: `aria-pressed=${pressed}` });
    await page.close();
  }
  {
    // A radio group: Tab enters it on the checked thing, arrows choose; the ring is drawn on the label.
    const { page } = await open(ctx, url('en', 'count', '?graphics=light'));
    const tabs = await tabTo(page, () => document.activeElement?.type === 'radio' && document.activeElement.name.endsWith('-thing'));
    const chain = () => page.evaluate(() => document.querySelector('[aria-live="polite"][aria-atomic="true"]')?.textContent?.slice(0, 60));
    const before = await chain();
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(200);
    const [value, ring] = await page.evaluate(() => [document.activeElement?.value, getComputedStyle(document.activeElement.closest('label')).outlineStyle !== 'none']);
    const after = await chain();
    checks.push({ what: 'what a thing is made of: thing chosen with → in its radio group', tabs, focus: ring, ok: tabs > 0 && value === 'phone' && before !== after, detail: `${value}: “${before}” → “${after}”` });
    await page.close();
  }
  {
    const { page } = await open(ctx, url('en', 'skeptic', '?graphics=light'));
    const before = await page.evaluate(() => document.body.textContent.match(/\d+ of \d+ objections shown/)?.[0]);
    const tabs = await tabTo(page, () => document.activeElement?.textContent?.trim() === 'Growth');
    await page.keyboard.press('Enter');
    const after = await page.evaluate(() => document.body.textContent.match(/\d+ of \d+ objections shown/)?.[0]);
    checks.push({ what: 'skeptic: topic filter by Tab + Enter', tabs, focus: await visibleFocus(page), ok: tabs > 0 && before !== after, detail: `${before} → ${after}` });
    await page.close();
  }
  {
    const { page } = await open(ctx, url('en', 'proof', '?graphics=light'));
    const tabs = await tabTo(page, () => document.activeElement?.type === 'search');
    const count = () => page.evaluate(() => document.activeElement?.closest('section, div')?.parentElement?.querySelector('[id$="-count"]')?.textContent);
    const before = await count();
    await page.keyboard.type('Amsterdam');
    await page.waitForTimeout(300);
    const after = await count();
    const itemTabs = await tabTo(page, () => /Amsterdam/.test(document.activeElement?.textContent ?? '') && document.activeElement?.hasAttribute('aria-pressed'), 10);
    await page.keyboard.press('Enter');
    const pressed = await page.evaluate(() => document.activeElement?.getAttribute('aria-pressed'));
    checks.push({ what: 'places: search by typing, result chosen by Tab + Enter', tabs, focus: await visibleFocus(page), ok: tabs > 0 && before !== after && itemTabs > 0 && pressed === 'true', detail: `${before} → ${after}` });
    await page.close();
  }
  {
    const { page } = await open(ctx, url('en', 'act', '?graphics=light'));
    const tabs = await tabTo(page, () => document.activeElement?.tagName === 'TEXTAREA' || (document.activeElement?.tagName === 'INPUT' && document.activeElement.closest('form') && /pass/i.test(document.activeElement.closest('section')?.textContent ?? '')));
    await page.keyboard.type('How to fix a bike');
    await tabTo(page, () => document.activeElement?.textContent?.trim() === 'Keep it', 6);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    const status = await page.evaluate(() => [...document.querySelectorAll('[role="status"]')].map((e) => e.textContent).find((t) => /Kept/.test(t ?? '')));
    checks.push({ what: 'time-binding: write and keep by keyboard', tabs, focus: await visibleFocus(page), ok: tabs > 0 && !!status, detail: status });
    await page.close();
  }
  {
    const { page } = await open(ctx, url('en', 'act', '?graphics=light'));
    const tabs = await tabTo(page, () => (document.activeElement?.getAttribute('aria-controls') ?? '').endsWith('-find'));
    await page.keyboard.press('Enter');
    const expanded = await page.evaluate(() => document.activeElement?.getAttribute('aria-expanded'));
    checks.push({ what: 'hidden find: opens by Tab + Enter', tabs, focus: await visibleFocus(page), ok: tabs > 0 && expanded === 'true', detail: `aria-expanded=${expanded}` });
    await page.close();
  }
  {
    // Headless Chrome has no voices: the button must say so instead of staying silent.
    const { page } = await open(ctx, url('en', 'skeptic', '?graphics=light'));
    const tabs = await tabTo(page, () => document.activeElement?.textContent?.trim() === 'Read aloud');
    const voices = await page.evaluate(() => speechSynthesis.getVoices().length);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2000);
    const status = await page.evaluate(() => document.querySelector('main [role="status"]')?.textContent);
    const buttons = await page.evaluate(() => [...document.querySelectorAll('main button')].map((b) => b.textContent.trim()).filter((t) => /reading|Read aloud/.test(t)));
    const ok = voices ? buttons.includes('Pause reading') : /no voice/.test(status ?? '');
    checks.push({ what: `read aloud by Enter (${voices} voices on this machine)`, tabs, focus: await visibleFocus(page), ok: tabs > 0 && ok, detail: voices ? buttons.join(', ') : status });
    await page.close();
  }
  {
    // Route change: a link followed by Enter; focus lands on the new page's h1 and the title changes.
    const { page } = await open(ctx, url('uk', 'home', '?graphics=light'));
    const title0 = await page.title();
    const tabs = await tabTo(page, () => document.activeElement?.tagName === 'A' && /\/uk\/why-it-matters\/?$/.test(document.activeElement.getAttribute('href') ?? ''), 60);
    await page.keyboard.press('Enter');
    await page.waitForURL(/why-it-matters/);
    await page.waitForTimeout(500);
    const [tag, h1, title] = await page.evaluate(() => [document.activeElement?.tagName, document.activeElement?.textContent?.trim().slice(0, 40), document.title]);
    checks.push({ what: 'route change: focus moves to the new h1, title changes', tabs, focus: await visibleFocus(page), ok: tabs > 0 && tag === 'H1' && title !== title0, detail: `${tag} “${h1}”; title “${title}”` });
    await page.close();
  }
  for (const c of checks) console.log(`${c.ok ? 'ok  ' : 'FAIL'} ${c.what} (Tab×${c.tabs}, focus ring: ${c.focus})${c.detail ? ` — ${c.detail}` : ''}`);
  report.results = checks;
  save();
}

if (mode === 'vitals') {
  const COMFORT = { en: 'Comfort', uk: 'Зручність', ru: 'Удобство' };
  // One page-specific interaction each, plus opening the comfort panel: INP≈ is the slowest of them.
  const press = (sel, key) => async (page) => {
    await page.locator(sel).first().focus();
    await page.keyboard.press(key);
  };
  const tap = (sel) => async (page) => page.locator(sel).first().tap();
  const pages = [
    ['en', 'home', null],
    ['uk', 'home', null],
    ['uk', 'sandbox', press('input[type=range]', 'ArrowRight')],
    ['uk', 'proof', tap('main button[aria-pressed="false"]')],
    ['uk', 'skeptic', null],
    ['ru', 'why', tap('main button[aria-pressed="false"]')],
    ['en', 'act', press('[role=application]', 'ArrowRight')],
    ['uk', 'home', null, '?graphics=standard'],
  ];
  // PAGES=uk:home,ru:why measures only those, with the same page-specific tap as in the full list.
  if (process.env.PAGES) {
    const known = (lang, key) => pages.find((x) => x[0] === lang && x[1] === key && !x[3]);
    pages.splice(0, pages.length, ...process.env.PAGES.split(',').map((x) => known(...x.split(':')) ?? [...x.split(':'), null]));
  }
  // Each page is visited RUNS times (default 3), each time in a fresh browser; the median is reported
  // with the range, because one lab run on a shared machine can be far off.
  const RUNS = Math.max(1, Number(process.env.RUNS ?? 3));
  const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  const measure = async (lang, key, act, query) => {
    // A fresh browser for every page (nothing of the site cached or compiled), warmed up on a
    // blank page so the browser's own start-up is not counted: a first visit in a running browser.
    // 2D runs composite on the CPU (--disable-gpu): headless Chrome's software GPU (SwiftShader) adds
    // ~200 ms to every frame it presents, which no real device has. Forced 3D needs WebGL, so it keeps it.
    const wants3D = /graphics=(standard|max)/.test(query);
    const args = wants3D ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] : ['--disable-gpu'];
    const own = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', headless: true, args });
    const ctx = await own.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto('data:text/html,<p>warm-up</p>');
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.enable');
    // Lighthouse's "slow 4G": 150 ms RTT, 1.6 Mbps down, 750 kbps up.
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await page.addInitScript(() => {
      window.__v = { lcp: 0, cls: 0, tbt: 0, fcpAt: 0, events: [] };
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__v.lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__v.cls += e.value))).observe({ type: 'layout-shift', buffered: true });
      // Lighthouse counts blocking time after the first contentful paint.
      new PerformanceObserver((l) =>
        l.getEntries().forEach((e) => {
          const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? Infinity;
          if (e.startTime + e.duration > fcp) window.__v.tbt += Math.max(0, e.startTime + e.duration - Math.max(e.startTime, fcp) - 50);
        }),
      ).observe({ type: 'longtask', buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => e.interactionId && window.__v.events.push([e.name, Math.round(e.duration)]))).observe({ type: 'event', buffered: true, durationThreshold: 16 });
    });
    await page.goto(url(lang, key, query), { waitUntil: 'load', timeout: 60000 });
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(2500);
    await page.getByRole('button', { name: COMFORT[lang], exact: true }).tap().catch(() => {});
    await page.waitForTimeout(500);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    // Pause and resume (header).
    await page.locator('header button[aria-pressed]').first().tap().catch(() => {});
    await page.waitForTimeout(400);
    await page.locator('header button[aria-pressed]').first().tap().catch(() => {});
    await page.waitForTimeout(400);
    if (act) {
      await act(page).catch((e) => console.log(`  (interaction failed: ${String(e).slice(0, 120)})`));
      await page.waitForTimeout(800);
    }
    const v = await page.evaluate(() => window.__v);
    const fcp = await page.evaluate(() => performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0);
    const inp = Math.max(0, ...v.events.map((e) => e[1]));
    const r = { lang, key, query, fcp: Math.round(fcp), lcp: Math.round(v.lcp), cls: Number(v.cls.toFixed(3)), tbt: Math.round(v.tbt), inp, events: v.events };
    await own.close();
    return r;
  };
  for (const [lang, key, act, query = ''] of pages) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) runs.push({ ...(await measure(lang, key, act, query)), load: Number(loadavg()[0].toFixed(1)) });
    const m = (k) => median(runs.map((x) => x[k]));
    const range = (k) => `${Math.min(...runs.map((x) => x[k]))}–${Math.max(...runs.map((x) => x[k]))}`;
    const r = { lang, key, query, fcp: m('fcp'), lcp: m('lcp'), cls: m('cls'), tbt: m('tbt'), inp: m('inp'), runs };
    report.results.push(r);
    console.log(`${lang} ${key}${query}: median of ${RUNS} — FCP ${r.fcp} ms, LCP ${r.lcp} ms, CLS ${r.cls}, TBT ${r.tbt} ms (${range('tbt')}), INP≈${r.inp} ms (${range('inp')}); load average ${runs.map((x) => x.load).join('/')}`);
    save();
  }
}

if (mode === 'shots') {
  const dir = `${OUT}screenshots/`;
  mkdirSync(dir, { recursive: true });
  const shoot = async (lang, key, width, theme, level, full = false) => {
    const ctx = await browser.newContext({ viewport: { width, height: width < 700 ? 812 : 900 }, colorScheme: theme, deviceScaleFactor: 1 });
    const { page, errors } = await open(ctx, url(lang, key, `?graphics=${level}&debug=world`));
    if (level !== 'light') await page.waitForFunction(() => window.__world?.useWorld?.getState?.().ready || window.__world?.useWorld?.getState?.().failed, null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(level === 'light' ? 600 : 2500);
    let file = `${dir}${lang}-${key}-${width}-${theme}-${level}.png`;
    if (!full) await page.screenshot({ path: file });
    else {
      // Scroll the way a reader does, one screen at a time: reveals and counters run, sticky
      // stages behave (a "full page" capture resizes the window and breaks both).
      const vh = await page.evaluate(() => window.innerHeight);
      for (let i = 0, y = 0; i < 40; i++, y += vh - 60) {
        const end = await page.evaluate((top) => {
          window.scrollTo({ top, behavior: 'instant' });
          return top + window.innerHeight >= document.documentElement.scrollHeight - 2;
        }, y);
        await page.waitForTimeout(level === 'light' ? 450 : 1000);
        file = `${dir}${lang}-${key}-${width}-${theme}-${level}-${String(i).padStart(2, '0')}.png`;
        await page.screenshot({ path: file });
        if (end) break;
      }
    }
    const state = await page.evaluate(() => {
      const w = window.__world?.useWorld?.getState?.();
      return w ? { ready: w.ready, failed: w.failed } : null;
    });
    report.results.push({ file: file.replace(OUT, ''), errors, state });
    console.log(`${file.replace(OUT, '')}${state ? ` ready=${state.ready} failed=${state.failed}` : ''}${errors.length ? ` errors: ${errors.join(' / ').slice(0, 200)}` : ''}`);
    await ctx.close();
  };
  const only = process.argv[3];
  if (!only || only === 'home')
    for (const width of [375, 768, 1440]) for (const theme of ['light', 'dark']) for (const level of ['light', 'standard', 'max']) await shoot('uk', 'home', width, theme, level);
  if (!only || only === 'pages')
    for (const key of Object.keys(SLUGS).filter((k) => k !== 'home'))
      for (const [width, theme] of [
        [375, 'light'],
        [1440, 'dark'],
      ])
        await shoot('uk', key, width, theme, 'standard', true);
  save();
}

await browser.close();
