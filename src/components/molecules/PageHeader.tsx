import type { ReactNode } from 'react';
import { useSettings } from '../../hooks/settings';
import { useI18n } from '../../i18n/I18nProvider';
import { Container } from '../atoms/Container';
import { ReadAloudButton } from './ReadAloudButton';

/** Page title, lead, read-aloud and — in simplified mode — a short summary. */
export function PageHeader({ title, lead, summary, children }: { title: string; lead: string; summary: string[]; children?: ReactNode }) {
  const { t } = useI18n();
  const { simplified } = useSettings();
  return (
    <header className="soft-bg pt-12 pb-10 sm:pt-20 sm:pb-14">
      <Container>
        {/* The site's name opens every h1, so each page heading names the subject it belongs to. */}
        <h1 className="prose-width">
          <span className="ui-text mb-3 block text-[0.95rem] font-bold text-dough-deep">{t.meta.siteName}</span>
          <span className="h-page block">{title}</span>
        </h1>
        <p className="lead prose-width mt-5">{lead}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <ReadAloudButton />
          {children}
        </div>
        {simplified && (
          <section aria-labelledby="in-short" className="prose-width mt-8 rounded-2xl bg-surface p-6 ring-2 ring-dough-deep">
            <h2 id="in-short" className="ui-text text-[1.1rem] font-bold">
              {t.ui.inShort}
            </h2>
            <ul className="mt-3 list-disc space-y-2 ps-6">
              {summary.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </header>
  );
}
