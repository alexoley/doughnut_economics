import { useEffect } from 'react';
import { useWorld } from '../../store/world';

/**
 * A small "done" mark: the doughnut ring closes around a tick. Pure SVG + CSS
 * (no animation library); with reduced motion it appears already closed.
 * It also asks the world for a short celebration (particles form a doughnut).
 */
export function DoneBadge({ size = 44 }: { size?: number }) {
  const cheer = useWorld((s) => s.cheer);
  useEffect(() => cheer(), [cheer]);
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" className="done-badge shrink-0">
      <circle cx="24" cy="24" r="17" fill="none" stroke="var(--c-sand)" strokeWidth="9" opacity="0.35" />
      <circle cx="24" cy="24" r="17" fill="none" stroke="var(--c-dough)" strokeWidth="9" pathLength={100} className="done-ring" />
      <path d="M17 24.5l5 5 9-11" fill="none" stroke="var(--c-dough-deep)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" pathLength={100} className="done-tick" />
    </svg>
  );
}
