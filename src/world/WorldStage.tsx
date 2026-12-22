import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { sameSelection, useGraphicsLevel, useWorld, type Selection, type ViewId } from '../store/world';
import { zoomOutForShift } from './camera';
import { registerStage, updateStage } from './stages';
import { World2D } from './World2D';

/**
 * A window into the world. Holds the flat 2D world (prerendered, also the
 * fallback) and a slot the shared 3D canvas moves into when this stage is
 * the most visible one. Decorative for assistive tech: every action has a
 * real control on the page, and the meaning is in the text.
 */
export function WorldStage({
  view,
  className = '',
  shiftX = 0,
  shiftY = 0,
  story = false,
  pickable = false,
  children,
}: {
  view: ViewId;
  className?: string;
  /** Moves the world sideways inside the stage (−0.5…0.5 of its width), e.g. to make room for text. */
  shiftX?: number;
  /** Moves the world up (positive) or down inside the stage, as a fraction of its height. */
  shiftY?: number;
  /** The home page's scroll story drives this stage's camera. */
  story?: boolean;
  /** Clicking the world selects a dimension (same as the buttons on the page). */
  pickable?: boolean;
  children?: ReactNode;
}) {
  const id = useId();
  const elRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const level = useGraphicsLevel();
  const hosting = useWorld((s) => s.ready && s.activeStage === id) && level >= 2;
  const still = useWorld((s) => s.paused || s.reducedMotion || s.calm);
  // Nothing moves where no one can see it: off-screen worlds hold their ambient motion.
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = elRef.current;
    const slot = slotRef.current;
    if (!el || !slot) return;
    const off = registerStage({ id, el, slot, view, ratio: 0, shiftX, shiftY, story });
    const io = new IntersectionObserver(
      ([e]) => {
        updateStage(id, { ratio: e.isIntersecting ? Math.max(e.intersectionRatio, 0.01) : 0 });
        setInView(e.isIntersecting);
      },
      {
        threshold: [0, 0.05, 0.15, 0.3, 0.5, 0.7, 0.9, 1],
      },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      off();
    };
    // Registered once per mount; later prop changes go through updateStage below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => updateStage(id, { view, shiftX, shiftY, story }), [id, view, shiftX, shiftY, story]);

  const onPick = useMemo(
    () =>
      pickable
        ? (s: Selection) => {
            const cur = useWorld.getState().selection;
            useWorld.getState().select(sameSelection(cur, s) ? null : s);
          }
        : undefined,
    [pickable],
  );

  return (
    <div
      ref={elRef}
      aria-hidden="true"
      data-world-stage=""
      data-pickable={pickable ? '' : undefined}
      className={`world-stage relative overflow-hidden ${className}`}
    >
      <div
        className={`world-2d absolute inset-0 transition-opacity duration-700 ${hosting ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
        style={
          shiftX || shiftY
            ? ({ transform: `translate(${shiftX * 100}%, ${-shiftY * 100}%)`, '--w2d-zoom': 1 / zoomOutForShift(shiftX) } as CSSProperties)
            : undefined
        }
      >
        <World2D view={view} still={still || level >= 2 || !inView} onPick={onPick} />
      </div>
      {/* Lets clicks through to the 2D world's hit areas; the 3D canvas inside takes them itself. */}
      <div ref={slotRef} data-world-slot="" className="pointer-events-none absolute inset-0" />
      {children}
    </div>
  );
}
