import type { Lang } from '../content/types';
import { localizedPath } from './routes';

/**
 * Where the footer's QR codes lead: the home page in the reader's language.
 * The images in public/qr/ are made by `npm run qr` (scripts/qr.mjs), which keeps
 * its own copy of this address; src/content/qr.test.ts checks that the two agree.
 */
export const QR_ORIGIN = 'https://doughnut-economics.vercel.app';

export const qrTarget = (lang: Lang): string => QR_ORIGIN + localizedPath(lang, 'home');

/** The address as people type it: no scheme, no trailing slash on the root. */
export const qrDisplay = (lang: Lang): string => qrTarget(lang).replace(/^https:\/\//, '').replace(/\.app\/$/, '.app');

/** The author's site; it has a Ukrainian version, the rest read the English one. */
export const authorUrl = (lang: Lang): string => (lang === 'uk' ? 'https://oleinyk.pp.ua/uk/' : 'https://oleinyk.pp.ua/');
