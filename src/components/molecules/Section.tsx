import type { ReactNode } from 'react';
import { Container } from '../atoms/Container';
import { Reveal } from './Reveal';

/** A titled page section with one reveal. `tone` picks a quiet background. */
export function Section({
  id,
  title,
  lead,
  children,
  tone = 'plain',
}: {
  id: string;
  title: string;
  lead?: string;
  children: ReactNode;
  tone?: 'plain' | 'panel' | 'sand';
}) {
  const bg = tone === 'panel' ? 'bg-panel' : tone === 'sand' ? 'bg-sandpanel' : '';
  return (
    <section aria-labelledby={`${id}-title`} className={`py-14 sm:py-20 ${bg}`}>
      <Container>
        <Reveal>
          <h2 id={`${id}-title`} className="h-section prose-width">
            {title}
          </h2>
          {lead && <p className="lead prose-width mt-4">{lead}</p>}
        </Reveal>
        <div className="mt-10">{children}</div>
      </Container>
    </section>
  );
}
