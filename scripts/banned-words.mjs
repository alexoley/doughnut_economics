/**
 * Words the brief bans from the site's texts ("просто", "легко", "всего лишь"
 * and their equivalents), per language. Shared by scripts/check-words.mjs and
 * the content test. "just" is allowed only in "safe and just space".
 */
export const BANNED = {
  ru: /(?<!\p{L})(просто|легко|всего лишь|всего-навсего)(?!\p{L})/iu,
  uk: /(?<!\p{L})(просто|легко|всього лише|всього-на-всього)(?!\p{L})/iu,
  en: /\b(simply|easily|easy|just|merely)\b(?! space)/i,
  es: /(?<!\p{L})(simplemente|fácil|fácilmente|tan solo)(?!\p{L})/iu,
  fr: /(?<!\p{L})(simplement|facile|facilement|tout simplement)(?!\p{L})/iu,
  pt: /(?<!\p{L})(simplesmente|fácil|facilmente|nada mais que)(?!\p{L})/iu,
  id: /(?<!\p{L})(sekadar|mudah|hanya saja|cuma)(?!\p{L})/iu,
};
