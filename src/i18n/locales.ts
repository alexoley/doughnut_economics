import type { Lang } from '../content/types';

/** Short code shown on the language button. */
export const LANG_SHORT: Record<Lang, string> = {
  uk: 'UA',
  en: 'EN',
  zh: 'ZH',
  hi: 'HI',
  es: 'ES',
  ar: 'AR',
  fr: 'FR',
  bn: 'BN',
  pt: 'PT',
  ru: 'RU',
  id: 'ID',
};

/** Each language is named in itself, so people find theirs without reading another. */
export const LANG_NATIVE: Record<Lang, string> = {
  uk: 'Українська',
  en: 'English',
  zh: '中文（简体）',
  hi: 'हिन्दी',
  es: 'Español',
  ar: 'العربية',
  fr: 'Français',
  bn: 'বাংলা',
  pt: 'Português',
  ru: 'Русский',
  id: 'Bahasa Indonesia',
};

/** BCP 47 tag for lang="" and hreflang="". */
export const LANG_TAG: Record<Lang, string> = {
  uk: 'uk',
  en: 'en',
  zh: 'zh-Hans',
  hi: 'hi',
  es: 'es',
  ar: 'ar',
  fr: 'fr',
  bn: 'bn',
  pt: 'pt',
  ru: 'ru',
  id: 'id',
};

/** Open Graph locale (language_TERRITORY), in the form Facebook and LinkedIn accept. */
export const OG_LOCALE: Record<Lang, string> = {
  uk: 'uk_UA',
  en: 'en_US',
  zh: 'zh_CN',
  hi: 'hi_IN',
  es: 'es_ES',
  ar: 'ar_AR',
  fr: 'fr_FR',
  bn: 'bn_IN',
  pt: 'pt_BR',
  ru: 'ru_RU',
  id: 'id_ID',
};
