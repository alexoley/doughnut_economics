import { CircleCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../../hooks/settings';

/**
 * Tiny Lottie micro-animation ("the doughnut closes, a person steps in").
 * lottie-web (light SVG player) and the JSON are loaded only when needed.
 * If either fails to load, or motion is reduced, a static icon is shown.
 */
export function LottieBadge({ size = 56 }: { size?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useSettings();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (reducedMotion || !ref.current) return;
    let anim: { destroy: () => void } | undefined;
    let cancelled = false;
    Promise.all([import('lottie-web/build/player/lottie_light'), import('../../assets/lottie/doughnut-complete.json')])
      .then(([lottie, data]) => {
        if (cancelled || !ref.current) return;
        anim = lottie.default.loadAnimation({
          container: ref.current,
          renderer: 'svg',
          loop: false,
          autoplay: true,
          animationData: data.default,
        });
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      anim?.destroy();
    };
  }, [reducedMotion]);

  if (reducedMotion || failed) {
    return <CircleCheck aria-hidden="true" className="shrink-0 text-dough-deep" style={{ width: size * 0.7, height: size * 0.7 }} />;
  }
  return <div ref={ref} aria-hidden="true" className="shrink-0" style={{ width: size, height: size }} />;
}
