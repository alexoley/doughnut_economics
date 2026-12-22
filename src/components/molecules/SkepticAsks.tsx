import { MessageCircleQuestion } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { Container } from '../atoms/Container';
import { useExtra } from './Extra';

/**
 * "A skeptic asks": links from a page to the objections it raises, each
 * opening its card on /skeptic. The skeptic section is the site's backbone,
 * so every page points to the strongest objection to what it just said.
 */
export function SkepticAsks({ ids }: { ids: string[] }) {
  const { x, xLang } = useExtra();
  const pathTo = useLocalizedPath();
  const uid = useId();
  const items = ids.map((id) => x.skeptic.items.find((it) => it.id === id)).filter((it) => it !== undefined);
  if (!items.length) return null;
  return (
    <Container className="pt-14">
      <aside aria-labelledby={uid} className="prose-width rounded-2xl bg-surface p-5 ring-1 ring-line">
        <p id={uid} className="ui-text flex items-center gap-2 font-bold" lang={xLang}>
          <MessageCircleQuestion aria-hidden="true" className="h-5 w-5 shrink-0 text-ocean" />
          {x.skeptic.labels.askLabel}
        </p>
        <ul className="mt-2 space-y-1.5">
          {items.map((it) => (
            <li key={it.id}>
              <Link
                to={`${pathTo('skeptic')}#objection-${it.id}`}
                className="text-[1.05rem] font-semibold text-ocean underline decoration-1 underline-offset-4 hover:decoration-2"
                lang={xLang}
              >
                {it.ask}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </Container>
  );
}
