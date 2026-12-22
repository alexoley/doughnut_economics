import { ArrowLeft, ArrowRight, ArrowUp, PartyPopper, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { AudienceId } from '../../content/types';
import { useSettings } from '../../hooks/settings';
import { useSettled } from '../../hooks/useSettled';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt, formatNumber } from '../../lib/format';
import { HARBOUR, SEA_H, SEA_W, SHIP_LENGTH, START, advance, toHarbour, type TrimState } from '../../sim/trimtab';
import { useWorld } from '../../store/world';
import { Button } from '../atoms/Button';
import { useExtra } from '../molecules/Extra';

const WAKE = 26;
/** Seconds of sea time per press when motion is paused: staged frames instead of animation. */
const STILL_STEP = 1;

function describe(s: TrimState, g: ReturnType<typeof useExtra>['x']['trim'], lang: string): string {
  const deg = (v: number) => formatNumber(Math.abs(v), lang);
  const side = <T extends { straight?: string; ahead?: string; left: string; right: string }>(v: number, set: T, eps: number) =>
    Math.abs(v) < eps ? (set.straight ?? set.ahead ?? '') : v < 0 ? set.left : set.right;
  // The tab is positive to port (left); the rudder and the ship are positive to starboard (right).
  const tab = fmt(side(-s.tab, g.tab, 1), { deg: deg(s.tab) });
  const rudder = fmt(side(s.rudder, g.rudder, 1), { deg: deg(s.rudder) });
  const ship = side(s.turn, g.ship, 0.5);
  const h = toHarbour(s);
  const lengths = h.distance / SHIP_LENGTH;
  const dist = lengths > 6 ? g.dist.far : lengths > 2 ? g.dist.near : g.dist.close;
  const harbour = fmt(side(h.bearing, g.harbour, 5), { deg: deg(Math.round(h.bearing / 5) * 5), dist });
  return `${tab}; ${rudder}; ${ship}; ${harbour}.`;
}

/**
 * Buckminster Fuller's trim tab as a small game: the visitor moves only the
 * tab; the rudder and the heavy ship follow with inertia. No timer, no way to
 * lose. Arrow keys, hold-down buttons or a sideways slide on the sea; with
 * motion paused, every press shows the next second as a still frame.
 */
export function TrimTabGame({ audience }: { audience: AudienceId }) {
  const { t, lang } = useI18n();
  const { x, xLang } = useExtra();
  const g = x.trim;
  const uid = useId();
  const { reducedMotion } = useSettings();
  const paused = useWorld((s) => s.paused);
  const still = reducedMotion || paused;

  const state = useRef<TrimState>(START);
  const input = useRef(0);
  const wake = useRef<[number, number][]>([]);
  const lastWake = useRef(0);
  const [view, setView] = useState<TrimState>(START);
  const [touched, setTouched] = useState(false);
  const [running, setRunning] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const shipRef = useRef<SVGGElement>(null);
  const rudderRef = useRef<SVGGElement>(null);
  const tabRef = useRef<SVGGElement>(null);
  const insetRudderRef = useRef<SVGGElement>(null);
  const insetTabRef = useRef<SVGGElement>(null);
  const wakeRef = useRef<SVGGElement>(null);
  const drag = useRef<{ id: number; x: number } | null>(null);

  const draw = useCallback((s: TrimState) => {
    shipRef.current?.setAttribute('transform', `translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) rotate(${s.heading.toFixed(2)})`);
    // SVG rotation is clockwise: the rudder (positive to starboard) swings its trailing edge right with a negative angle.
    rudderRef.current?.setAttribute('transform', `rotate(${(-s.rudder).toFixed(2)} 0 24)`);
    tabRef.current?.setAttribute('transform', `rotate(${s.tab.toFixed(2)} 0 39)`);
    insetRudderRef.current?.setAttribute('transform', `rotate(${(-s.rudder).toFixed(2)} 0 0)`);
    insetTabRef.current?.setAttribute('transform', `rotate(${s.tab.toFixed(2)} 0 62)`);
    if (s.t - lastWake.current > 0.18 && !s.arrived) {
      lastWake.current = s.t;
      wake.current = [...wake.current.slice(-(WAKE - 1)), [s.x, s.y]];
    }
    const dots = wakeRef.current?.children;
    if (dots)
      for (let i = 0; i < WAKE; i++) {
        const p = wake.current[wake.current.length - 1 - i];
        const c = dots[i] as SVGCircleElement;
        if (!p) {
          c.setAttribute('opacity', '0');
          continue;
        }
        c.setAttribute('cx', p[0].toFixed(1));
        c.setAttribute('cy', p[1].toFixed(1));
        c.setAttribute('opacity', (0.55 * (1 - i / WAKE)).toFixed(2));
      }
  }, []);

  // The animation loop runs only while the sea is on screen, the tab is visible and motion is allowed.
  useEffect(() => {
    if (still || !running) return;
    const el = svgRef.current;
    let raf = 0;
    let last = 0;
    let acc = 0;
    let visible = true;
    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      state.current = advance(state.current, input.current, dt);
      draw(state.current);
      acc += dt;
      if (acc > 0.25) {
        acc = 0;
        setView(state.current);
      }
      const s = state.current;
      // Settled in the harbour: stop until the next start.
      if (s.arrived && Math.abs(s.turn) < 0.05 && Math.abs(s.rudder) < 0.1 && Math.abs(s.tab) < 0.1) {
        setView(s);
        setRunning(false);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (!raf && visible && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    if (el) io.observe(el);
    document.addEventListener('visibilitychange', wake);
    wake();
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', wake);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [still, running, draw]);

  useEffect(() => draw(state.current), [draw]);
  // Arriving is celebrated like the other completions: particles in the world and, if sound is on, a chord.
  useEffect(() => {
    if (view.arrived) useWorld.getState().cheer();
  }, [view.arrived]);

  const begin = () => {
    setTouched(true);
    if (!running && !state.current.arrived) setRunning(true);
  };
  /** Still mode: one press = one second of sea time, shown at once. */
  const stepStill = (u: number) => {
    setTouched(true);
    state.current = advance(state.current, u, STILL_STEP);
    draw(state.current);
    setView(state.current);
  };
  const hold = (u: number) => {
    if (still) return stepStill(u);
    input.current = u;
    begin();
  };
  const release = () => {
    input.current = 0;
  };
  const reset = () => {
    input.current = 0;
    state.current = START;
    wake.current = [];
    lastWake.current = 0;
    draw(START);
    setView(START);
    setRunning(false);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (still && (e.key === 'ArrowUp' || e.key === 'w')) {
      e.preventDefault();
      if (!e.repeat) stepStill(0);
      return;
    }
    const u = e.key === 'ArrowLeft' || e.key === 'a' ? -1 : e.key === 'ArrowRight' || e.key === 'd' ? 1 : 0;
    if (!u) return;
    e.preventDefault();
    if (still) {
      if (!e.repeat) stepStill(u);
      return;
    }
    hold(u);
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(e.key)) release();
  };

  // A sideways slide on the sea moves the tab: further from where the finger landed = more tab.
  const onSeaDown = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onSeaMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const u = Math.max(-1, Math.min(1, (e.clientX - d.x) / 60));
    if (Math.abs(u) < 0.15) return;
    if (still) return;
    input.current = u;
    begin();
  };
  const onSeaUp = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (still) {
      const u = Math.max(-1, Math.min(1, (e.clientX - d.x) / 60));
      if (Math.abs(u) >= 0.15) stepStill(u);
    }
    release();
  };

  const holdProps = (u: number) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      hold(u);
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      if (still) {
        if (!e.repeat) stepStill(u);
      } else hold(u);
    },
    onKeyUp: (e: KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === ' ' || e.key === 'Enter') release();
    },
  });

  const status = view.arrived ? g.arrived : describe(view, g, lang);
  const live = useSettled(status, 900);
  const actions = t.act.actions[audience].slice(0, 3);

  return (
    <div className="space-y-5">
      <p className="lead prose-width" lang={xLang}>
        {g.goal}
      </p>
      <p className="prose-width text-ink-2" lang={xLang}>
        {g.how}
      </p>

      <div className="overflow-hidden rounded-[2rem] bg-ocean-soft ring-1 ring-line">
        <svg
          ref={svgRef}
          direction="ltr"
          viewBox={`0 0 ${SEA_W} ${SEA_H}`}
          tabIndex={0}
          role="application"
          aria-label={g.seaLabel}
          aria-describedby={`${uid}-status`}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          onBlur={release}
          onPointerDown={onSeaDown}
          onPointerMove={onSeaMove}
          onPointerUp={onSeaUp}
          onPointerCancel={onSeaUp}
          className="block h-auto w-full cursor-grab touch-pan-y select-none focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-ocean"
        >
          {/* Waves */}
          <g fill="none" stroke="var(--c-surface)" strokeWidth={2} opacity={0.6} strokeLinecap="round">
            {[48, 120, 196, 268, 330].map((y, i) => (
              <path key={y} d={`M${20 + i * 37} ${y} q18 -8 36 0 t36 0 M${330 - i * 23} ${y + 26} q18 -8 36 0 t36 0`} />
            ))}
          </g>

          {/* The harbour: a doughnut of land with a lighthouse */}
          <g>
            <circle cx={HARBOUR.x} cy={HARBOUR.y} r={(HARBOUR.inner + HARBOUR.outer) / 2} fill="none" stroke="var(--c-dough)" strokeWidth={HARBOUR.outer - HARBOUR.inner} />
            <circle cx={HARBOUR.x} cy={HARBOUR.y} r={HARBOUR.outer} fill="none" stroke="var(--c-dough-deep)" strokeWidth={2} />
            <circle cx={HARBOUR.x} cy={HARBOUR.y} r={HARBOUR.inner} fill="none" stroke="var(--c-dough-deep)" strokeWidth={2} strokeDasharray="5 5" />
            <g transform={`translate(${HARBOUR.x + 30} ${HARBOUR.y - 30})`}>
              <path d="M-5 10 L-3 -12 L3 -12 L5 10 Z" fill="var(--c-surface)" stroke="var(--c-ink)" strokeWidth={1.5} />
              <rect x={-4} y={-18} width={8} height={6} rx={1} fill="#ffd36a" stroke="var(--c-ink)" strokeWidth={1.5} />
            </g>
            <text x={HARBOUR.x} y={HARBOUR.y + HARBOUR.outer + 18} textAnchor="middle" className="ui-text" fontSize={14} fontWeight={700} fill="var(--c-ink)" lang={xLang}>
              {g.legend.harbour}
            </text>
          </g>

          <g ref={wakeRef} fill="var(--c-surface)">
            {Array.from({ length: WAKE }, (_, i) => (
              <circle key={i} r={3.2 - (i / WAKE) * 2} opacity={0} />
            ))}
          </g>

          {/* The ship, drawn pointing up; its group is moved and turned every frame */}
          <g ref={shipRef} transform={`translate(${START.x} ${START.y}) rotate(${START.heading})`}>
            <g ref={rudderRef}>
              <rect x={-2.2} y={24} width={4.4} height={15} rx={1.5} fill="var(--c-ocean)" />
              <g ref={tabRef}>
                <rect x={-1.6} y={38} width={3.2} height={7} rx={1} fill="var(--c-over-fill)" />
              </g>
            </g>
            <path d="M0 -26 C11 -16 12 -4 12 8 L11 21 Q0 27 -11 21 L-12 8 C-12 -4 -11 -16 0 -26 Z" fill="var(--c-surface)" stroke="var(--c-ink)" strokeWidth={2.2} />
            <rect x={-7} y={-6} width={14} height={16} rx={3} fill="var(--c-sand)" stroke="var(--c-ink)" strokeWidth={1.4} />
          </g>

          {/* Close-up of the stern: the big rudder and the small tab, drawn large */}
          <g transform="translate(14 14)">
            <rect width={118} height={128} rx={16} fill="var(--c-surface)" opacity={0.92} />
            <g transform="translate(42 26)">
              <circle r={5} fill="var(--c-ink)" />
              <g ref={insetRudderRef}>
                <rect x={-5} y={0} width={10} height={64} rx={4} fill="var(--c-ocean)" />
                <g ref={insetTabRef}>
                  <rect x={-3.5} y={60} width={7} height={26} rx={3} fill="var(--c-over-fill)" />
                </g>
              </g>
            </g>
            <g className="ui-text" fontSize={12} fontWeight={700} fill="var(--c-ink)" lang={xLang}>
              <text x={60} y={44}>
                {g.legend.rudder}
              </text>
              <text x={60} y={108}>
                {g.legend.tab}
              </text>
            </g>
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-stretch gap-3">
        <button
          type="button"
          {...holdProps(-1)}
          className="ui-text flex min-h-14 flex-1 touch-none flex-col items-center justify-center rounded-2xl bg-ocean px-4 py-2 font-bold text-white select-none active:scale-[0.98] sm:flex-none sm:px-8 dark:text-[#0b1a2a]"
        >
          <span className="flex items-center gap-2" lang={xLang}>
            <ArrowLeft aria-hidden="true" className="h-5 w-5" />
            {g.left}
          </span>
          <span className="text-[0.8rem] font-semibold opacity-90" lang={xLang}>
            {g.hintLeft}
          </span>
        </button>
        {still && (
          <button
            type="button"
            onClick={() => stepStill(0)}
            className="ui-text flex min-h-14 flex-1 flex-col items-center justify-center rounded-2xl bg-surface px-4 py-2 font-bold text-ink ring-2 ring-ocean select-none active:scale-[0.98] sm:flex-none sm:px-6"
          >
            <span className="flex items-center gap-2" lang={xLang}>
              <ArrowUp aria-hidden="true" className="h-5 w-5" />
              {g.wait}
            </span>
            <span className="text-[0.8rem] font-semibold text-ink-2" lang={xLang}>
              {g.waitHint}
            </span>
          </button>
        )}
        <button
          type="button"
          {...holdProps(1)}
          className="ui-text flex min-h-14 flex-1 touch-none flex-col items-center justify-center rounded-2xl bg-ocean px-4 py-2 font-bold text-white select-none active:scale-[0.98] sm:flex-none sm:px-8 dark:text-[#0b1a2a]"
        >
          <span className="flex items-center gap-2" lang={xLang}>
            {g.right}
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </span>
          <span className="text-[0.8rem] font-semibold opacity-90" lang={xLang}>
            {g.hintRight}
          </span>
        </button>
        <Button onClick={reset} className="self-center">
          <RotateCcw aria-hidden="true" className="h-4 w-4" />
          <span lang={xLang}>{g.reset}</span>
        </Button>
      </div>
      {still && (
        <p className="ui-text text-[0.92rem] font-semibold text-ink-2" lang={xLang}>
          {g.stillNote}
        </p>
      )}

      <p id={`${uid}-status`} className="ui-text rounded-2xl bg-surface px-4 py-3 text-[0.95rem] ring-1 ring-line" lang={xLang}>
        {status}
      </p>
      <p className="sr-only" aria-live="polite" lang={xLang}>
        {touched ? live : ''}
      </p>

      {view.arrived && (
        <div className="rounded-3xl bg-panel p-6 ring-2 ring-dough">
          <h3 className="h-card flex items-center gap-2" lang={xLang}>
            <PartyPopper aria-hidden="true" className="h-6 w-6 text-dough-deep" />
            {g.nextTitle}
          </h3>
          <p className="mt-2" lang={xLang}>
            {g.nextLead}
          </p>
          <ul className="mt-4 space-y-2">
            {actions.map((a) => (
              <li key={a} className="rounded-xl bg-surface p-4 ring-1 ring-line">
                {a}
              </li>
            ))}
          </ul>
          <a href="#actions-title" className="ui-text mt-4 inline-block font-semibold text-ocean underline underline-offset-4" lang={xLang}>
            {g.allActions}
          </a>
        </div>
      )}
    </div>
  );
}
