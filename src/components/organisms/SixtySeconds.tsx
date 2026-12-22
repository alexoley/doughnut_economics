import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useSettings } from '../../hooks/settings';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt } from '../../lib/format';
import { useWorld } from '../../store/world';
import { Button, buttonClass } from '../atoms/Button';
import { MiniDoughnut, type MarkFocus } from './DoughnutMark';

const STEP_MS = 12_000;
const FOCUS: MarkFocus[] = ['all', 'needs', 'ceilings', 'world', 'dough'];

/**
 * "Understand in 60 seconds": five 12-second steps in a native <dialog>
 * (focus trap and Esc come from the browser). Auto-advance can be paused
 * (WCAG 2.2.2) and starts paused under reduced motion / simplified mode.
 */
export function SixtySeconds({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const s = t.home.sixty;
  const { reducedMotion } = useSettings();
  const pathTo = useLocalizedPath();
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  // The site-wide Pause also holds the tour (WCAG 2.2.2): it starts held and the timer waits.
  const paused = useWorld((w) => w.paused);
  const [playing, setPlaying] = useState(!reducedMotion && !paused);
  const total = s.steps.length;
  const last = step === total - 1;

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open) {
      setStep(0);
      setPlaying(!reducedMotion && !useWorld.getState().paused);
      if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
      else dlg.setAttribute('open', '');
    } else if (dlg.open) {
      if (typeof dlg.close === 'function') dlg.close();
      else dlg.removeAttribute('open');
    }
  }, [open, reducedMotion]);

  useEffect(() => {
    if (!open || !playing || paused || last) return;
    const id = window.setTimeout(() => setStep((n) => Math.min(n + 1, total - 1)), STEP_MS);
    return () => window.clearTimeout(id);
  }, [open, playing, paused, step, last, total]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="sixty-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-[min(46rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)] overflow-auto rounded-3xl bg-surface p-0 text-ink shadow-soft backdrop:bg-[rgb(11_26_42/0.65)]"
    >
      <div className="p-6 sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <h2 id="sixty-title" className="ui-text text-[1.1rem] font-bold">
            {s.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-panel hover:bg-ocean-soft"
          >
            <X aria-hidden="true" className="h-5 w-5" />
            <span className="sr-only">{s.close}</span>
          </button>
        </div>

        {/* progress: one bar per step */}
        <div className="mt-5 flex gap-1.5" aria-hidden="true">
          {s.steps.map((_, i) => (
            <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
              <span
                key={`${i}-${step}-${playing}`}
                className="sixty-bar block h-full rounded-full bg-dough-deep"
                style={
                  i < step
                    ? { width: '100%' }
                    : i === step && playing && !paused && !last
                      ? { width: '100%', animation: `sixty-fill ${STEP_MS}ms linear` }
                      : { width: i === step ? '100%' : '0%' }
                }
              />
            </span>
          ))}
        </div>

        <div className="mt-6 grid items-center gap-6 sm:grid-cols-[13rem_1fr]">
          <MiniDoughnut focus={FOCUS[step]} label={s.steps[step].title} className="mx-auto h-auto w-40 sm:w-full" />
          <div aria-live="polite">
            <p className="ui-text text-[0.85rem] font-semibold text-ink-2">{fmt(s.stepOf, { n: step + 1, total })}</p>
            <h3 className="h-card mt-2 text-[1.6rem]">{s.steps[step].title}</h3>
            <p className="mt-3 text-[1.08rem]">{s.steps[step].text}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button onClick={() => setStep((n) => Math.max(0, n - 1))} disabled={step === 0}>
            <ChevronLeft aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
            {s.prev}
          </Button>
          {!last && (
            <Button onClick={() => setPlaying((p) => !p)} aria-pressed={!playing}>
              {playing ? <Pause aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />}
              {playing ? s.pause : s.play}
            </Button>
          )}
          {!last && (
            <Button onClick={onClose} className="ms-auto">
              {s.skip}
            </Button>
          )}
          {last ? (
            <Link to={pathTo('what')} onClick={onClose} className={buttonClass('primary', 'ms-auto')}>
              {s.finish}
            </Link>
          ) : (
            <Button variant="primary" onClick={() => setStep((n) => Math.min(total - 1, n + 1))}>
              {s.next}
              <ChevronRight aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
            </Button>
          )}
        </div>
      </div>
    </dialog>
  );
}
