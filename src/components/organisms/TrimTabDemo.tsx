import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useSettings } from '../../hooks/settings';
import { useI18n } from '../../i18n/I18nProvider';
import { Button } from '../atoms/Button';

/**
 * Buckminster Fuller's trim tab, top-down: the small tab turns, the water
 * flow turns the big rudder, the rudder turns the ship. Three phases,
 * each announced to screen readers. Under reduced motion it jumps to the end.
 */
export function TrimTabDemo() {
  const { t } = useI18n();
  const d = t.act.trimDemo;
  const { reducedMotion } = useSettings();
  const [phase, setPhase] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (reducedMotion) {
      setPhase(3);
      setRunning(false);
      return;
    }
    if (phase >= 3) {
      setRunning(false);
      return;
    }
    const id = window.setTimeout(() => setPhase((p) => p + 1), phase === 0 ? 50 : 900);
    return () => window.clearTimeout(id);
  }, [running, phase, reducedMotion]);

  const spring = { type: 'spring', stiffness: 60, damping: 14 } as const;

  return (
    <figure className="m-0 rounded-[2rem] bg-ocean-soft p-5 sm:p-8">
      <svg direction="ltr" viewBox="10 45 520 210" role="img" aria-label={d.label} className="h-auto w-full">
        {/* water lines */}
        {[60, 110, 190, 240].map((y) => (
          <path key={y} d={`M0 ${y} Q150 ${y - 8} 300 ${y} T600 ${y}`} fill="none" stroke="var(--c-surface)" strokeWidth={3} opacity={0.7} />
        ))}
        <motion.g
          animate={{ rotate: phase >= 3 ? -10 : 0 }}
          transition={spring}
          style={{ originX: '300px', originY: '150px', transformBox: 'view-box' }}
        >
          {/* hull */}
          <path d="M120 118 L420 118 Q480 150 420 182 L120 182 Q110 150 120 118 Z" fill="var(--c-surface)" stroke="var(--c-ink)" strokeWidth={3} />
          <rect x="200" y="134" width="150" height="32" rx="8" fill="var(--c-sand)" />
          {/* rudder pivoting at the stern */}
          <motion.g
            animate={{ rotate: phase >= 2 ? 22 : 0 }}
            transition={spring}
            style={{ originX: '120px', originY: '150px', transformBox: 'view-box' }}
          >
            <rect x="62" y="144" width="58" height="12" rx="4" fill="var(--c-ocean)" />
            {/* trim tab pivoting at the rudder's trailing edge */}
            <motion.g
              animate={{ rotate: phase >= 1 ? -38 : 0 }}
              transition={spring}
              style={{ originX: '64px', originY: '150px', transformBox: 'view-box' }}
            >
              <rect x="40" y="146" width="26" height="8" rx="3" fill="var(--c-over-fill)" />
            </motion.g>
          </motion.g>
        </motion.g>
        {phase >= 1 && phase < 3 && (
          <g stroke="var(--c-ocean)" strokeWidth={3} fill="none" strokeLinecap="round">
            <path d="M30 170 q15 10 30 0" />
            <path d="M24 186 q18 12 36 0" />
          </g>
        )}
      </svg>
      <figcaption className="mt-4">
        <p className="text-[0.98rem] text-ink-2">{d.caption}</p>
        <ol className="ui-text mt-4 flex flex-col gap-2 sm:flex-row sm:gap-4" aria-live="polite">
          {d.steps.map((s, i) => (
            <li
              key={s}
              aria-current={phase === i + 1 ? 'step' : undefined}
              className={`flex-1 rounded-xl px-4 py-3 text-[0.92rem] font-semibold transition-colors ${
                phase >= i + 1 ? 'bg-surface text-ink ring-2 ring-ink' : 'bg-surface/50 text-ink-2'
              }`}
            >
              <span className="me-2 tabular-nums">{i + 1}.</span>
              {s}
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            variant="primary"
            disabled={running || phase === 3}
            onClick={() => {
              setPhase(0);
              setRunning(true);
            }}
          >
            {d.button}
          </Button>
          <Button onClick={() => setPhase(0)} disabled={running || phase === 0}>
            {d.reset}
          </Button>
        </div>
      </figcaption>
    </figure>
  );
}
