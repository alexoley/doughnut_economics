import { ExternalLink as ExternalIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useI18n } from '../../i18n/I18nProvider';

export function ExternalLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  const { t } = useI18n();
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <ExternalIcon aria-hidden="true" className="ms-1 inline h-[0.85em] w-[0.85em] align-baseline opacity-70" />
      <span className="sr-only"> {t.ui.newTab}</span>
    </a>
  );
}
