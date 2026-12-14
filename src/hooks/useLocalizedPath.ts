import { useCallback } from 'react';
import type { RouteKey } from '../content/types';
import { localizedPath } from '../data/routes';
import { useI18n } from '../i18n/I18nProvider';

/** Link target for a page in the language being read. */
export function useLocalizedPath(): (key: RouteKey) => string {
  const { lang } = useI18n();
  return useCallback((key: RouteKey) => localizedPath(lang, key), [lang]);
}
