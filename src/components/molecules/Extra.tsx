import { Languages } from 'lucide-react';
import { useI18n } from '../../i18n/I18nProvider';

/**
 * Version 2 texts are full in Ukrainian, English and Russian. Elsewhere the
 * English text is shown; this hook says which language it is in, so sections
 * can set lang="en" for screen readers and translators.
 */
export function useExtra() {
  const { t, lang } = useI18n();
  const foreign = t.extraLang !== lang;
  return { x: t.extra, xLang: foreign ? t.extraLang : undefined, foreign };
}

/** A quiet note above English sections in languages without a full translation. */
export function TranslationNote({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  const { foreign } = useExtra();
  if (!foreign) return null;
  return (
    <p className={`ui-text flex items-center gap-2 text-[0.86rem] text-ink-2 ${className}`}>
      <Languages aria-hidden="true" className="h-4 w-4 shrink-0" />
      {t.chrome.translationNote}
    </p>
  );
}
