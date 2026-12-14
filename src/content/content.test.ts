import { describe, expect, it } from 'vitest';
import { SOURCES } from '../data/sources';
import { CONTENT } from '../test/render';
import en from './en';
import ru from './ru';
import { LANGS } from './types';
import uk from './uk';

/** Structural fingerprint: keys plus array lengths, ignoring the text itself. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
  }
  return typeof value;
}

function allStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => allStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => allStrings(v, out));
  return out;
}

describe('content', () => {
  it.each(LANGS.filter((l) => l !== 'en'))('%s has exactly the same structure as English', (lang) => {
    expect(shape(CONTENT[lang])).toEqual(shape(en));
  });

  it('each language declares its own html lang, direction and Western digits in numbers', () => {
    const tags = new Set(LANGS.map((l) => CONTENT[l].meta.htmlLang));
    expect(tags.size).toBe(LANGS.length);
    for (const l of LANGS) expect(CONTENT[l].meta.dir).toBe(l === 'ar' ? 'rtl' : 'ltr');
    const nativeDigits = /[\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\u09E6-\u09EF]/;
    for (const l of LANGS) expect(allStrings(CONTENT[l]).filter((s) => nativeDigits.test(s))).toEqual([]);
  });

  it('keeps Raworth’s 12 social and 9 ecological dimensions', () => {
    expect(Object.keys(en.doughnut.needs)).toHaveLength(12);
    expect(Object.keys(en.doughnut.ceilings)).toHaveLength(9);
  });

  it.each(LANGS.map((l) => [l, CONTENT[l]] as const))('%s: skeptic section has at least 7 objections, each with disputed points and real sources', (_, c) => {
    expect(c.skeptic.items.length).toBeGreaterThanOrEqual(7);
    for (const item of c.skeptic.items) {
      expect(item.contested.length).toBeGreaterThan(0);
      expect(item.answer.length).toBeGreaterThan(0);
      expect(item.sources.length).toBeGreaterThan(0);
      item.sources.forEach((s) => expect(SOURCES[s]).toBeDefined());
    }
  });

  it('avoids the dismissive words the brief bans', () => {
    const banned: Array<[string, RegExp, string[]]> = [
      ['ru', /(?<!\p{L})(просто|легко|всего лишь)(?!\p{L})/iu, allStrings(ru)],
      ['uk', /(?<!\p{L})(просто|легко|всього лише)(?!\p{L})/iu, allStrings(uk)],
      ['en', /\b(simply|easily|easy|just)\b(?! space)/i, allStrings(en)],
      ['es', /(?<!\p{L})(simplemente|fácil|fácilmente|tan solo)(?!\p{L})/iu, allStrings(CONTENT.es)],
      ['fr', /(?<!\p{L})(simplement|facile|facilement|tout simplement)(?!\p{L})/iu, allStrings(CONTENT.fr)],
      ['pt', /(?<!\p{L})(simplesmente|fácil|facilmente|nada mais que)(?!\p{L})/iu, allStrings(CONTENT.pt)],
      ['id', /(?<!\p{L})(sekadar|mudah|hanya saja|cuma)(?!\p{L})/iu, allStrings(CONTENT.id)],
    ];
    for (const [lang, re, strings] of banned) {
      const hits = strings.filter((s) => re.test(s));
      expect(hits, `${lang}: ${hits.join(' | ')}`).toEqual([]);
    }
  });

  it('every cited source has an https link or is a book cited by title', () => {
    for (const s of Object.values(SOURCES)) {
      if (s.url) expect(s.url).toMatch(/^https:\/\//);
      else expect(s.title.length).toBeGreaterThan(5);
    }
  });
});
