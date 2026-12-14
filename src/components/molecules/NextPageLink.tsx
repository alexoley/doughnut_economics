import { Link } from 'react-router';
import type { RouteKey } from '../../content/types';
import { nextRoute } from '../../data/routes';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { useI18n } from '../../i18n/I18nProvider';
import { Container } from '../atoms/Container';

export function NextPageLink({ current }: { current: RouteKey }) {
  const { t } = useI18n();
  const next = nextRoute(current);
  const pathTo = useLocalizedPath();
  if (!next) return null;
  return (
    <Container className="py-14">
      <Link
        to={pathTo(next.key)}
        className="group ui-text flex flex-col gap-1 border-t-2 border-ink pt-5 text-ink no-underline"
      >
        <span className="text-[0.95rem] font-semibold text-ink-2">{t.ui.nextPage}</span>
        <span className="h-section group-hover:text-ocean">{t.nav[next.key]}</span>
      </Link>
    </Container>
  );
}
