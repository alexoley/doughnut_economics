/**
 * Server entry used only at build time (scripts/prerender.mjs): renders any
 * route in any language to HTML, so every address ships with its text and
 * metadata before JavaScript runs.
 */
import { prerenderToNodeStream } from 'react-dom/static';
import App from './App';
import ar from './content/ar';
import bn from './content/bn';
import en from './content/en';
import es from './content/es';
import fr from './content/fr';
import hi from './content/hi';
import id from './content/id';
import pt from './content/pt';
import ru from './content/ru';
import type { Content, Lang } from './content/types';
import uk from './content/uk';
import zh from './content/zh';

export { LANGS } from './content/types';
export { DEFAULT_LANG, ROUTES, localizedPath } from './data/routes';
export { LANG_TAG } from './i18n/locales';
export { buildHead, ogImagePath, renderHeadTags } from './seo/head';

export const CONTENT: Record<Lang, Content> = { uk, en, zh, hi, es, ar, fr, bn, pt, ru, id };

/** Full HTML of the app at `location`, after every lazy page has resolved. */
export async function renderApp(location: string, lang: Lang): Promise<string> {
  const { prelude } = await prerenderToNodeStream(
    <App initialLang={lang} initialContent={CONTENT[lang]} location={location} />,
    // React otherwise "outlines" any Suspense boundary over ~12.8 kB: the page body is
    // emitted as a hidden <div id="S:0"> after the footer and moved into <main> by an
    // inline script, so crawlers that don't run JS see only the "Loading…" fallback.
    { progressiveChunkSize: Infinity },
  );
  const chunks: Buffer[] = [];
  for await (const chunk of prelude) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  return Buffer.concat(chunks).toString('utf8');
}
