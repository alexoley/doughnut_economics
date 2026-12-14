/**
 * Absolute origin of the production site, without a trailing slash, e.g.
 * "https://doughnut.example.org". Set at build time from SITE_URL, or on Vercel
 * from VERCEL_PROJECT_PRODUCTION_URL (see vite.config.ts). Empty in embedded
 * preview builds, where canonical and Open Graph URLs are simply left out.
 */
export const SITE_URL: string = (import.meta.env.VITE_SITE_URL ?? '').replace(/\/+$/, '');
