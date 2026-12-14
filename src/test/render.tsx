import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import ar from '../content/ar';
import bn from '../content/bn';
import en from '../content/en';
import es from '../content/es';
import fr from '../content/fr';
import hi from '../content/hi';
import id from '../content/id';
import pt from '../content/pt';
import ru from '../content/ru';
import type { Content, Lang } from '../content/types';
import uk from '../content/uk';
import zh from '../content/zh';
import { SettingsProvider } from '../hooks/settings';
import { I18nProvider } from '../i18n/I18nProvider';

export const CONTENT: Record<Lang, Content> = { uk, en, zh, hi, es, ar, fr, bn, pt, ru, id };

/** Render inside the same providers the app uses, with content loaded synchronously. */
export function renderWithProviders(ui: ReactElement, { lang = 'en' as Lang, route = '/' } = {}) {
  return render(
    <SettingsProvider>
      <I18nProvider initialLang={lang} initialContent={CONTENT[lang]}>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </I18nProvider>
    </SettingsProvider>,
  );
}
