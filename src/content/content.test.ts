import { describe, expect, it } from 'vitest';
import { BANNED } from '../../scripts/banned-words.mjs';
import { SOURCES } from '../data/sources';
import { CONTENT } from '../test/render';
import en from './en';
import { FACTS, INDICATOR_SOURCE } from './facts';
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

  it.each(LANGS.map((l) => [l, CONTENT[l]] as const))('%s: ten objections, each with every part of the card and real sources', (_, c) => {
    const items = c.extra.skeptic.items;
    expect(items).toHaveLength(10);
    expect(new Set(items.map((i) => i.id)).size).toBe(10);
    for (const item of items) {
      expect(item.objection.length).toBeGreaterThan(40);
      expect(item.shortAnswer.length).toBeGreaterThan(40);
      expect(item.answer.length).toBeGreaterThan(0);
      expect(item.skepticRight.length).toBeGreaterThan(0);
      expect(item.contested.length).toBeGreaterThan(0);
      expect(item.sources.length).toBeGreaterThan(0);
      item.sources.forEach((s) => expect(SOURCES[s]).toBeDefined());
    }
    // Same cards in the same order in every language, so deep links work everywhere.
    expect(items.map((i) => i.id)).toEqual(en.extra.skeptic.items.map((i) => i.id));
  });

  it('full v2 texts exist for Ukrainian, English and Russian; the rest fall back to English', () => {
    expect(uk.extraLang).toBe('uk');
    expect(ru.extraLang).toBe('ru');
    expect(en.extraLang).toBe('en');
    for (const l of LANGS.filter((x) => !['uk', 'en', 'ru'].includes(x))) expect(CONTENT[l].extraLang).toBe('en');
  });

  it('avoids the dismissive words the brief bans', () => {
    const banned: Array<[string, RegExp, string[]]> = [
      ['ru', BANNED.ru, allStrings(ru)],
      ['uk', BANNED.uk, allStrings(uk)],
      ['en', BANNED.en, allStrings(en)],
      ['es', BANNED.es, allStrings(CONTENT.es)],
      ['fr', BANNED.fr, allStrings(CONTENT.fr)],
      ['pt', BANNED.pt, allStrings(CONTENT.pt)],
      ['id', BANNED.id, allStrings(CONTENT.id)],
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

  it('every fact names a source from the registry and the day it was checked', () => {
    for (const [id, fact] of Object.entries(FACTS)) {
      expect(SOURCES[fact.source], id).toBeDefined();
      expect(fact.checked, id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(SOURCES[INDICATOR_SOURCE]).toBeDefined();
  });
});
