import { Accessibility, Monitor, Moon, Sun } from 'lucide-react';
import { useId } from 'react';
import { useSettings, type ThemeChoice } from '../../hooks/settings';
import { useI18n } from '../../i18n/I18nProvider';
import { HeaderSheet } from './HeaderSheet';

/**
 * Accessibility panel: theme (light / dark / system) and simplified mode
 * (bigger type, no motion, short summaries).
 */
export function AccessibilityToggle() {
  const { t } = useI18n();
  const { theme, setTheme, simplified, setSimplified } = useSettings();
  const id = useId();

  const themes: { value: ThemeChoice; label: string; Icon: typeof Sun }[] = [
    { value: 'light', label: t.ui.themeLight, Icon: Sun },
    { value: 'dark', label: t.ui.themeDark, Icon: Moon },
    { value: 'system', label: t.ui.themeSystem, Icon: Monitor },
  ];

  return (
    <HeaderSheet
      buttonLabel={t.ui.settings}
      buttonContent={<Accessibility aria-hidden="true" className="h-5 w-5" />}
      title={t.ui.settings}
      closeLabel={t.home.sixty.close}
    >
      {() => (
        <>
          <fieldset className="mt-4 min-w-0">
            <legend className="ui-text mb-2.5 text-[0.88rem] font-semibold text-ink-2">{t.ui.theme}</legend>
            <div className="grid grid-cols-3 gap-2">
              {themes.map(({ value, label, Icon }) => (
                <label
                  key={value}
                  className="ui-text flex min-h-[4.6rem] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl bg-panel px-1 text-center text-[0.82rem] leading-tight font-semibold ring-inset transition-colors has-[:checked]:bg-ocean-soft has-[:checked]:ring-2 has-[:checked]:ring-ocean has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus"
                >
                  <input
                    type="radio"
                    name={`${id}-theme`}
                    value={value}
                    checked={theme === value}
                    onChange={() => setTheme(value)}
                    className="sr-only"
                  />
                  <Icon aria-hidden="true" className="h-5 w-5" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-panel p-4">
            <div className="min-w-0">
              <p id={`${id}-simple`} className="ui-text text-[0.98rem] font-bold">
                {t.ui.simplified}
              </p>
              <p id={`${id}-simple-hint`} className="ui-text mt-1 text-[0.82rem] leading-snug text-ink-2">
                {t.ui.simplifiedHint}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={simplified}
              aria-labelledby={`${id}-simple`}
              aria-describedby={`${id}-simple-hint`}
              onClick={() => setSimplified(!simplified)}
              className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full ring-1 ring-inset transition-colors ${
                simplified ? 'bg-dough-deep ring-dough-deep' : 'bg-surface ring-line'
              }`}
            >
              <span
                aria-hidden="true"
                className={`inline-block h-6 w-6 rounded-full shadow transition-transform ${
                  simplified ? 'translate-x-7 bg-white rtl:-translate-x-7' : 'translate-x-1 bg-ink-2 rtl:-translate-x-1'
                }`}
              />
            </button>
          </div>
        </>
      )}
    </HeaderSheet>
  );
}
