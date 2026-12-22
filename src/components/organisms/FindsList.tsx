import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FINDS } from '../../data/finds';
import { SOURCES } from '../../data/sources';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { useI18n } from '../../i18n/I18nProvider';
import { readJson, STORAGE_KEYS } from '../../lib/storage';
import { ExternalLink } from '../atoms/ExternalLink';
import { useExtra } from '../molecules/Extra';

/** Every hidden find on one list, so no fact depends on being found. */
export function FindsList() {
  const { t } = useI18n();
  const { x, xLang } = useExtra();
  const f = x.finds;
  const pathTo = useLocalizedPath();
  const [found, setFound] = useState<string[]>([]);

  // Read after hydration: the prerendered page knows nothing about this browser.
  useEffect(() => {
    const v = readJson<string[]>(STORAGE_KEYS.finds, []);
    setFound(Array.isArray(v) ? v : []);
  }, []);

  const [before, after] = f.where.split('{page}');
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {FINDS.map((it) => {
        const src = SOURCES[it.source];
        return (
          <li key={it.id} className="rounded-2xl bg-surface p-5 ring-1 ring-line">
            <p lang={xLang}>{f.items[it.id]}</p>
            {src.url && (
              <p className="mt-2 text-[0.9rem]">
                {t.ui.footnote}: <ExternalLink href={src.url}>{src.title}</ExternalLink>
              </p>
            )}
            <p className="ui-text mt-3 text-[0.85rem] text-ink-2">
              <span lang={xLang}>{before}</span>
              <Link to={pathTo(it.route)} className="font-semibold text-ocean underline underline-offset-2">
                {t.nav[it.route]}
              </Link>
              <span lang={xLang}>{after}</span>
            </p>
            {found.includes(it.id) && (
              <p className="ui-text mt-2 flex items-center gap-1.5 text-[0.85rem] font-semibold text-dough-deep" lang={xLang}>
                <Check aria-hidden="true" className="h-4 w-4" />
                {f.found}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
