import { useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { Certainty } from '../../content/types';
import type { SourceId } from '../../data/sources';
import { SOURCES } from '../../data/sources';
import { useSettings } from '../../hooks/settings';
import { useI18n } from '../../i18n/I18nProvider';
import { formatNumber } from '../../lib/format';
import { Badge } from '../atoms/Badge';
import { ExternalLink } from '../atoms/ExternalLink';

export interface StatCounterProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  certainty: Certainty;
  source?: SourceId;
  durationMs?: number;
}

/**
 * Shows the real number from the start (prerendered HTML, no JS, crawlers).
 * A counter that begins below the fold counts up once when it is scrolled
 * into view. Screen readers always get the final value; the animated digits
 * are hidden from them.
 */
export function StatCounter({ value, decimals = 0, prefix = '', suffix = '', label, certainty, source, durationMs = 1400 }: StatCounterProps) {
  const { t } = useI18n();
  const { reducedMotion } = useSettings();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  // Out of sight after loading: the counter is "armed" and counts up from zero when reached.
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!reducedMotion && el && el.getBoundingClientRect().top > window.innerHeight) setArmed(true);
    // Decided once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!armed || reducedMotion || !inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reducedMotion, armed, value, durationMs]);

  const display = armed && !reducedMotion ? shown : value;
  const locale = t.meta.htmlLang;
  const final = `${prefix}${formatNumber(value, locale, decimals)}${suffix}`;
  const src = source ? SOURCES[source] : undefined;

  return (
    <div ref={ref} className="flex flex-col gap-2 border-t-2 border-ink pt-4">
      <p className="ui-text text-[clamp(2.6rem,2rem+2.4vw,3.6rem)] leading-none font-extrabold tracking-tight tabular-nums">
        <span aria-hidden="true">
          {prefix}
          {formatNumber(display, locale, decimals)}
          {suffix}
        </span>
        <span className="sr-only">{final}</span>
      </p>
      <p className="text-[1rem] leading-snug text-ink-2">{label}</p>
      <p className="flex flex-wrap items-center gap-2 text-[0.85rem]">
        <Badge kind={certainty} />
        {src?.url && (
          <ExternalLink href={src.url} className="ui-text">
            {src.short ?? [src.publisher, src.year].filter(Boolean).join(', ')}
          </ExternalLink>
        )}
      </p>
    </div>
  );
}
