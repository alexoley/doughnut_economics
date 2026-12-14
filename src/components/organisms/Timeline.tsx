import type { TimelineEvent } from '../../content/types';
import { SOURCES } from '../../data/sources';
import { ExternalLink } from '../atoms/ExternalLink';

/** Vertical timeline. A real sequence, so it is an ordered list. */
export function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="relative ms-2 border-s-2 border-line">
      {events.map((e) => {
        const src = SOURCES[e.source];
        return (
          <li key={`${e.date}-${e.title}`} className="relative pb-10 ps-8 last:pb-0">
            <span aria-hidden="true" className="absolute top-1.5 -start-[9px] h-4 w-4 rounded-full border-2 border-bg bg-dough-deep" />
            <p className="ui-text text-[0.9rem] font-bold text-dough-deep">{e.date}</p>
            <h3 className="ui-text mt-1 text-[1.2rem] font-bold">{e.title}</h3>
            <p className="prose-width mt-1">{e.text}</p>
            {src.url && (
              <p className="mt-1 text-[0.85rem]">
                <ExternalLink href={src.url} className="text-ink-2">
                  {src.publisher.split(' — ')[0]}
                </ExternalLink>
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
