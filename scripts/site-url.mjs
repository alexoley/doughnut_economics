/**
 * The site's absolute origin, used for canonical, hreflang, og:url, og:image,
 * the sitemap and robots.txt. Order of precedence:
 *   1. SITE_URL (set it in Vercel → Settings → Environment Variables once you have a domain);
 *   2. VERCEL_PROJECT_PRODUCTION_URL, which Vercel sets on every build, previews included:
 *      the shortest production custom domain, or the project's *.vercel.app domain;
 *   3. local builds only: http://localhost:4173 (the `vite preview` address), with a warning.
 */
export function resolveSiteUrl({ localFallback = true } = {}) {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) return normalise(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return normalise(vercel);
  return localFallback ? 'http://localhost:4173' : '';
}

export function isLocalFallback(url) {
  return url === 'http://localhost:4173';
}

function normalise(value) {
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  const url = new URL(withScheme);
  return url.origin;
}
