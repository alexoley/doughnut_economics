import { useId } from 'react';
import { authorUrl, qrDisplay, qrTarget } from '../../data/qr';
import { SOURCES } from '../../data/sources';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt } from '../../lib/format';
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
  const { t, lang } = useI18n();
  const f = t.footer;
  const id = useId();
  const qr = `${import.meta.env.BASE_URL}qr/${lang}`;
  const [beforeName, afterName = ''] = f.madeBy.split('{name}');
  return (
    <footer className="mt-auto border-t border-line bg-panel">
      <Container className="grid gap-12 py-14 md:grid-cols-2">
        <div>
          <h2 className="h-section text-[1.9rem]">{f.deeperTitle}</h2>
          <p className="mt-3 text-ink-2">{f.deeperText}</p>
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
      {/* Share: a code that opens this site's home page in the reader's language. */}
      <Container className="border-t border-line py-10">
        <section aria-labelledby={`${id}-qr`} className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {/* White on any theme: phone cameras need dark modules on a light ground. */}
          <img
            src={`${qr}.svg`}
            alt={fmt(f.qrAlt, { url: qrTarget(lang) })}
            width={176}
            height={176}
            loading="lazy"
            decoding="async"
            className="h-44 w-44 shrink-0 rounded-2xl bg-white ring-1 ring-line"
          />
          <div className="max-w-prose">
            <h2 id={`${id}-qr`} className="ui-text text-[1.1rem] font-bold">
              {f.qrTitle}
            </h2>
            <p className="mt-2 text-ink-2">{f.qrText}</p>
            <p className="ui-text mt-3 text-[0.95rem]">
              {f.qrAddress}{' '}
              {/* Moves to its own line whole; breaks inside (at the hyphen first) only on the narrowest phones. */}
              <bdi dir="ltr" translate="no" className="inline-block max-w-full font-semibold text-ink select-all [overflow-wrap:anywhere]">
                {qrDisplay(lang)}
              </bdi>
            </p>
            <p className="ui-text mt-2 text-[0.95rem]">
              {f.qrDownload}{' '}
              <a href={`${qr}.png`} download={`doughnut-economics-qr-${lang}.png`} className="font-semibold">
                PNG
              </a>
              {' · '}
              <a href={`${qr}.svg`} download={`doughnut-economics-qr-${lang}.svg`} className="font-semibold">
                SVG
              </a>
            </p>
          </div>
        </section>
      </Container>
      <Container className="ui-text flex flex-col gap-2 border-t border-line py-6 text-[0.82rem] text-ink-2 sm:flex-row sm:flex-wrap sm:justify-between sm:gap-x-6">
        <p>{f.license}</p>
        <p>
          {beforeName}
          <bdi>
            <ExternalLink href={authorUrl(lang)} className="font-semibold">
              {f.author}
            </ExternalLink>
          </bdi>
          {afterName}
        </p>
        <p>{f.noTracking}</p>
      </Container>
    </footer>
  );
}
