import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { formatBits, QUIET, qrMatrix, qrSvg, qrUrl } from '../../scripts/qr-encode.mjs';
import { qrTarget } from '../data/qr';
import { CONTENT } from '../test/render';
import { LANGS } from './types';

const publicQr = (file: string) => join(process.cwd(), 'public', 'qr', file);

describe('footer QR codes', () => {
  it.each(LANGS)('%s: the committed code opens that language’s home page (re-run `npm run qr` if not)', (lang) => {
    expect(qrUrl(lang)).toBe(qrTarget(lang));
    const svg = readFileSync(publicQr(`${lang}.svg`), 'utf8');
    expect(svg).toBe(qrSvg(qrMatrix(qrTarget(lang), 'M')));
    const png = readFileSync(publicQr(`${lang}.png`));
    expect([...png.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  });

  it('draws the fixed parts of the symbol as the standard defines them', () => {
    const m = qrMatrix('https://doughnut-economics.vercel.app/uk/', 'M');
    expect(m.size).toBe(m.version * 4 + 17);
    // Finder pattern in the top-left corner: a dark ring, a light ring, a 3×3 dark centre.
    const finder = m.rows.slice(0, 7).map((row) => row.slice(0, 7).map((d) => (d ? 1 : 0)).join(''));
    expect(finder).toEqual(['1111111', '1000001', '1011101', '1011101', '1011101', '1000001', '1111111']);
    // Timing pattern alternates along row 6 between the finders.
    for (let x = 8; x < m.size - 8; x++) expect(m.rows[6][x]).toBe(x % 2 === 0);
    // Format information next to the top-left finder holds the level and the chosen mask.
    const bits = formatBits(m.level, m.mask);
    const read = [0, 1, 2, 3, 4, 5, 7, 8].map((y) => m.rows[y][8]);
    expect(read).toEqual([0, 1, 2, 3, 4, 5, 6, 7].map((i) => ((bits >>> i) & 1) === 1));
    expect(m.rows[m.size - 8][8]).toBe(true); // the dark module
    expect(QUIET).toBe(4);
  });

  it('every language has the share texts and a credit line with one {name}', () => {
    for (const lang of LANGS) {
      const f = CONTENT[lang].footer;
      expect(f.qrAlt).toContain('{url}');
      expect(f.madeBy.split('{name}')).toHaveLength(2);
      expect(f.author.trim()).not.toBe('');
    }
  });
});
