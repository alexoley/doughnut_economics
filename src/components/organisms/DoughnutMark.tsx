import { useEffect, useId, useRef } from 'react';
import { CEILING_STATUS_2025 } from '../../data/doughnut';
import type { CeilingId } from '../../content/types';
import { useSettings } from '../../hooks/settings';
import { CEILING_SEGMENTS, C, NEED_SEGMENTS, R, SIZE, ringPath, wedgePath } from '../../lib/doughnutGeometry';

export type MarkFocus = 'all' | 'needs' | 'ceilings' | 'world' | 'dough';

/**
 * Non-interactive doughnut drawing used in the hero and the 60-second story.
 * `focus` dims everything except the part being explained.
 */
export function MiniDoughnut({ focus = 'all', label, className = '' }: { focus?: MarkFocus; label: string; className?: string }) {
  const uid = useId();
  const dim = (on: boolean) => (focus === 'all' || on ? 1 : 0.22);
  return (
    <svg direction="ltr" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label} className={className}>
      <defs>
        <radialGradient id={`${uid}-dough`} cx="0" cy="0" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0.5" style={{ stopColor: 'color-mix(in oklab, var(--c-dough) 70%, white)' }} />
          <stop offset="0.71" style={{ stopColor: 'var(--c-dough)' }} />
        </radialGradient>
        <radialGradient id={`${uid}-hole`} cx="0" cy="0" r="80" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: 'var(--c-hole)', stopOpacity: 0.55 }} />
          <stop offset="1" style={{ stopColor: 'var(--c-hole)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <g transform={`translate(${C} ${C})`}>
        <g opacity={dim(focus === 'dough')} style={{ transition: 'opacity .5s' }}>
          <path d={ringPath(R.foundation, R.ceiling)} fill={`url(#${uid}-dough)`} />
        </g>
        <g opacity={dim(focus === 'needs' || focus === 'world')} style={{ transition: 'opacity .5s' }}>
          {NEED_SEGMENTS.map((s) => (
            <path key={s.id} d={s.path} fill="color-mix(in oklab, var(--c-sand) 70%, var(--c-surface))" />
          ))}
          {focus === 'world' &&
            NEED_SEGMENTS.map((s) => <path key={`w-${s.id}`} d={wedgePath(s, R.needInner, R.shortfallOuter)} fill="var(--c-short-fill)" />)}
        </g>
        <g opacity={dim(focus === 'ceilings' || focus === 'world')} style={{ transition: 'opacity .5s' }}>
          {CEILING_SEGMENTS.map((s) => (
            <path key={s.id} d={s.path} fill="color-mix(in oklab, var(--c-ocean) 24%, var(--c-surface))" />
          ))}
          {focus === 'world' &&
            CEILING_SEGMENTS.filter((s) => CEILING_STATUS_2025[s.id as CeilingId] === 'breached').map((s) => (
              <path key={`o-${s.id}`} d={wedgePath(s, R.ceilOuter + 3, R.overshootOuter)} fill="var(--c-over-fill)" />
            ))}
        </g>
        <circle r={R.foundation} fill="none" stroke="var(--c-dough-deep)" strokeWidth={3} />
        <circle r={R.ceiling} fill="none" stroke="var(--c-dough-deep)" strokeWidth={3} />
        <circle r={R.hole - 4} fill={`url(#${uid}-hole)`} />
      </g>
    </svg>
  );
}

/**
 * Hero doughnut. Rotates with scroll (GSAP ScrollTrigger, loaded lazily)
 * and its hole breathes slowly. Both are skipped under reduced motion.
 */
export function HeroDoughnut({ label }: { label: string }) {
  const uid = useId();
  const spinRef = useRef<SVGGElement>(null);
  const { reducedMotion } = useSettings();

  useEffect(() => {
    if (reducedMotion || !spinRef.current) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled || !spinRef.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        const trigger = spinRef.current?.closest('section') ?? undefined;
        gsap.to(spinRef.current, {
          rotation: 80,
          svgOrigin: `${C} ${C}`,
          ease: 'none',
          scrollTrigger: { trigger, start: 'top top', end: 'bottom top', scrub: 0.8 },
        });
        gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
          gsap.to(el, {
            yPercent: Number(el.dataset.parallax ?? 20),
            ease: 'none',
            scrollTrigger: { trigger, start: 'top top', end: 'bottom top', scrub: true },
          });
        });
      });
      revert = () => ctx.revert();
    });
    return () => {
      cancelled = true;
      revert?.();
    };
  }, [reducedMotion]);

  return (
    <svg direction="ltr" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label} className="h-auto w-full">
      <defs>
        <radialGradient id={`${uid}-dough`} cx="0" cy="0" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0.5" style={{ stopColor: 'color-mix(in oklab, var(--c-dough) 60%, white)' }} />
          <stop offset="0.71" style={{ stopColor: 'var(--c-dough)' }} />
        </radialGradient>
        <radialGradient id={`${uid}-hole`} cx="0" cy="0" r="90" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: 'var(--c-hole)', stopOpacity: 0.7 }} />
          <stop offset="0.75" style={{ stopColor: 'var(--c-hole)', stopOpacity: 0.12 }} />
          <stop offset="1" style={{ stopColor: 'var(--c-hole)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <g ref={spinRef}>
        <g transform={`translate(${C} ${C})`}>
          <path d={ringPath(R.foundation, R.ceiling)} fill={`url(#${uid}-dough)`} />
          {NEED_SEGMENTS.map((s, i) => (
            <path
              key={s.id}
              d={s.path}
              fill={`color-mix(in oklab, var(--c-sand) ${55 + (i % 3) * 12}%, var(--c-surface))`}
            />
          ))}
          {CEILING_SEGMENTS.map((s, i) => (
            <path
              key={s.id}
              d={s.path}
              fill={`color-mix(in oklab, var(--c-ocean) ${18 + (i % 3) * 9}%, var(--c-surface))`}
            />
          ))}
          <circle r={R.foundation} fill="none" stroke="var(--c-dough-deep)" strokeWidth={3} />
          <circle r={R.ceiling} fill="none" stroke="var(--c-dough-deep)" strokeWidth={3} />
        </g>
      </g>
      <g transform={`translate(${C} ${C})`}>
        <circle r={R.hole + 2} className="hole-pulse" fill={`url(#${uid}-hole)`} />
      </g>
    </svg>
  );
}
