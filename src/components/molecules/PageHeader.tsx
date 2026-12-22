import { useEffect, type ReactNode } from 'react';
import { useSettings } from '../../hooks/settings';
import { useI18n } from '../../i18n/I18nProvider';
import { useWorld, type ViewId } from '../../store/world';
import { WorldStage } from '../../world/WorldStage';
import { Container } from '../atoms/Container';
import { ReadAloudButton } from './ReadAloudButton';

/**
 * Page title, lead, read-aloud and — in simplified mode — a short summary.
 * With `view`, a window into the world sits beside the title: arriving on a
 * page flies the camera to this page's place in the same world.
 */
export function PageHeader({
  title,
  lead,
  summary,
  children,
  view,
  calm = false,
}: {
  title: string;
  lead: string;
  summary: string[];
  children?: ReactNode;
  view?: ViewId;
  /** The world holds still and the light goes flat (used by the skeptic page). */
  calm?: boolean;
}) {
  const { t } = useI18n();
  const { simplified } = useSettings();

  useEffect(() => {
    if (!calm) return;
    useWorld.getState().setScene({ calm: true });
    return () => useWorld.getState().setScene({ calm: false });
  }, [calm]);

  return (
    <header className="soft-bg relative pt-10 pb-10 sm:pt-16 sm:pb-14">
      <Container className={view ? 'grid items-center gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]' : ''}>
        <div>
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
        </div>
        {view && <WorldStage view={view} pickable className="mx-auto aspect-[4/3] w-full max-w-[34rem] lg:aspect-square" />}
      </Container>
    </header>
  );
}
