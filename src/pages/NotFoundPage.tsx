import { Link } from 'react-router';
import { Container } from '../components/atoms/Container';
import { useLocalizedPath } from '../hooks/useLocalizedPath';
import { usePageMeta } from '../hooks/usePageMeta';
import { useI18n } from '../i18n/I18nProvider';

export default function NotFoundPage() {
  usePageMeta(null);
  const { t } = useI18n();
  const pathTo = useLocalizedPath();
  return (
    <Container className="py-24">
      <h1 className="h-page">{t.ui.notFoundTitle}</h1>
      <p className="lead mt-4">{t.ui.notFoundText}</p>
      <Link to={pathTo('home')} className="ui-text mt-8 inline-flex min-h-11 items-center rounded-full bg-ocean px-6 font-semibold text-white no-underline dark:text-[#0b1a2a]">
        {t.ui.backHome}
      </Link>
    </Container>
  );
}
