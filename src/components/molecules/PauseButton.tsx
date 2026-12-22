import { Pause, Play } from 'lucide-react';
import { useI18n } from '../../i18n/I18nProvider';
import { useWorld } from '../../store/world';

/** Always in the header: stops every moving thing on the page (the world, ambient animation). */
export function PauseButton() {
  const { t } = useI18n();
  const paused = useWorld((s) => s.paused);
  const setPaused = useWorld((s) => s.setPaused);
  return (
    <button
      type="button"
      aria-pressed={paused}
      onClick={() => setPaused(!paused)}
      className="ui-text inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-panel px-3 text-ink hover:bg-ocean-soft"
    >
      {paused ? <Play aria-hidden="true" className="h-5 w-5" /> : <Pause aria-hidden="true" className="h-5 w-5" />}
      <span className="sr-only">{paused ? t.chrome.play : t.chrome.pause}</span>
    </button>
  );
}
