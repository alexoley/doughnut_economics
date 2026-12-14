import { useRef, type PointerEvent } from 'react';
import { useSettings } from '../../hooks/settings';
import { Button, type ButtonProps } from './Button';

/**
 * Primary call to action that leans a few pixels toward the pointer.
 * Disabled for touch, reduced motion and simplified mode.
 */
export function MagneticButton(props: ButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const { reducedMotion } = useSettings();

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
    const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
    ref.current.style.transform = `translate(${dx * 8}px, ${dy * 6}px)`;
  };
  const reset = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <Button
      ref={ref}
      {...props}
      onPointerMove={onMove}
      onPointerLeave={reset}
      onBlur={reset}
      className={`transition-transform duration-200 ease-out ${props.className ?? ''}`}
    />
  );
}
