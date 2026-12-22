import { useEffect, useRef } from 'react';
import { useSettings } from '../hooks/settings';
import { effectiveLevel, restoreSoundSettings, useGraphicsLevel, useWorld } from '../store/world';
import type { Engine } from './engine';
import { forcedChoiceFromUrl, pageHasWebGL2, pickLevel, readHintsAsync } from './quality';

/**
 * Decides the graphics level, loads the 3D engine only when it will be used
 * (after the page is idle), and keeps the world in step with the reader's
 * settings. Renders nothing itself.
 */
export function WorldHost() {
  const level = useGraphicsLevel();
  const detected = useWorld((s) => s.detected);
  const { resolvedTheme, reducedMotion } = useSettings();
  const engine = useRef<Engine | null>(null);
  const wants3D = detected && level >= 2;

  const paused = useWorld((s) => s.paused);

  useEffect(() => {
    useWorld.setState({ theme: resolvedTheme, reducedMotion });
  }, [resolvedTheme, reducedMotion]);

  useEffect(() => {
    document.documentElement.classList.toggle('paused', paused);
  }, [paused]);

  useEffect(() => {
    let alive = true;
    restoreSoundSettings();
    // Until the answer comes, the 2D world (level 1) is shown: nothing waits for it.
    readHintsAsync().then((hints) => {
      if (!alive) return;
      useWorld.getState().setDetected(pickLevel(hints), hints.webgl2);
      // A ?graphics= in the address wins over the saved choice (setDetected restores that one).
      const forced = forcedChoiceFromUrl();
      if (forced) useWorld.setState({ graphicsChoice: forced });
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!wants3D) return;
    let cancelled = false;
    const start = () => {
      // The worker's answer is not enough: the page may still be refused a context.
      if (!pageHasWebGL2()) {
        useWorld.getState().fail();
        return;
      }
      import('./engine')
        .then((m) => m.createEngine(effectiveLevel(useWorld.getState())))
        .then((e) => {
          if (cancelled) e.dispose();
          else engine.current = e;
        })
        .catch((err) => {
          console.error('[world] 3D could not start, showing 2D instead.', err);
          useWorld.getState().fail();
        });
    };
    const idle = 'requestIdleCallback' in window;
    const handle = idle ? window.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 900);
    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      engine.current?.dispose();
      engine.current = null;
    };
    // The engine is created once per "3D on" period; level changes go through setLevel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wants3D]);

  useEffect(() => {
    if (level >= 2) engine.current?.setLevel(level);
  }, [level]);

  return null;
}
