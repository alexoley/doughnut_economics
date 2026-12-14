import { SOURCES } from '../../data/sources';
import { useI18n } from '../../i18n/I18nProvider';
import { Container } from '../atoms/Container';
import { ExternalLink } from '../atoms/ExternalLink';
import { EmailForm } from './EmailForm';

export const DEEPER_LINKS = [
  { key: 'deal', href: 'https://doughnuteconomics.org/' },
  { key: 'beyond', href: SOURCES.hlegReport.url! },
  { key: 'book', href: SOURCES.raworthBook.url! },
  { key: 'leeds', href: SOURCES.goodLifeLeeds.url! },
] as const;

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-auto border-t border-line bg-panel">
      <Container className="grid gap-12 py-14 md:grid-cols-2">
        <div>
          <h2 className="h-section text-[1.9rem]">{t.footer.deeperTitle}</h2>
          <p className="mt-3 text-ink-2">{t.footer.deeperText}</p>
          <ul className="mt-5 flex flex-col gap-3">
            {DEEPER_LINKS.map((l) => (
              <li key={l.key}>
                <ExternalLink href={l.href} className="ui-text font-semibold">
                  {t.act.deeper[l.key]}
                </ExternalLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:pt-2">
          <EmailForm />
        </div>
      </Container>
      <Container className="ui-text flex flex-col gap-2 border-t border-line py-6 text-[0.82rem] text-ink-2 sm:flex-row sm:justify-between">
        <p>{t.footer.license}</p>
        <p>{t.footer.noTracking}</p>
      </Container>
    </footer>
  );
}
