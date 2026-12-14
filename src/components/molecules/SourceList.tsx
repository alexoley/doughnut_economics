import type { SourceId } from '../../data/sources';
import { SOURCES } from '../../data/sources';
import { ExternalLink } from '../atoms/ExternalLink';

export function SourceList({ ids, className = '' }: { ids: SourceId[]; className?: string }) {
  return (
    <ul className={`flex flex-col gap-2 text-[0.92rem] leading-snug ${className}`}>
      {ids.map((id) => {
        const s = SOURCES[id];
        const meta = [s.publisher, s.year].filter(Boolean).join(', ');
        return (
          <li key={id}>
            {s.url ? (
              <ExternalLink href={s.url}>{s.title}</ExternalLink>
            ) : (
              <cite className="not-italic">{s.title}</cite>
            )}
            <span className="text-ink-2"> — {meta}</span>
          </li>
        );
      })}
    </ul>
  );
}
