import { Check, Languages } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { LANGS } from '../../content/types';
import { localizedPath, parsePath } from '../../data/routes';
import { useI18n } from '../../i18n/I18nProvider';
import { LANG_NATIVE, LANG_SHORT, LANG_TAG } from '../../i18n/locales';
import { writeStorage, STORAGE_KEYS } from '../../lib/storage';
import { HeaderSheet } from './HeaderSheet';

export { LANG_NATIVE, LANG_SHORT };

/**
 * Real links to the same page in every language (/proof/ → /uk/proof/), so each
 * version has its own address that can be shared, bookmarked and indexed.
 */
export function LanguageSwitcher() {
  const { lang, t, switching } = useI18n();
  const { pathname } = useLocation();
  const key = parsePath(pathname).key ?? 'home';
  return (
    <HeaderSheet
      buttonLabel={`${t.ui.language}: ${LANG_NATIVE[lang]}`}
      buttonContent={
        <>
          {/* Below 360 px the code alone ("UA") leaves the logo room next to the four buttons. */}
          <Languages aria-hidden="true" className="h-5 w-5 max-[359px]:hidden" />
          <span aria-hidden="true">{LANG_SHORT[lang]}</span>
        </>
      }
      title={t.ui.language}
      closeLabel={t.home.sixty.close}
    >
      {(close) => (
        <ul className="mt-4 grid grid-cols-2 gap-2" aria-busy={switching}>
          {LANGS.map((l) => {
            const active = l === lang;
            return (
              <li key={l}>
                <Link
                  to={localizedPath(l, key)}
                  hrefLang={LANG_TAG[l]}
                  lang={LANG_TAG[l]}
                  dir={l === 'ar' ? 'rtl' : 'ltr'}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => {
                    writeStorage(STORAGE_KEYS.lang, l);
                    close();
                  }}
                  className={`ui-text flex min-h-12 w-full items-center justify-between gap-2 rounded-2xl px-4 text-start text-[0.95rem] font-semibold text-ink no-underline transition-colors ${
                    active ? 'bg-ocean-soft ring-2 ring-ocean ring-inset' : 'bg-panel hover:bg-ocean-soft'
                  }`}
                >
                  <span>{LANG_NATIVE[l]}</span>
                  {active ? (
                    <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
                  ) : (
                    <span aria-hidden="true" className="ui-text text-[0.75rem] text-ink-2">
                      {LANG_SHORT[l]}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </HeaderSheet>
  );
}
