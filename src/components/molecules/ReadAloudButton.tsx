import { Square, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';

function supported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

/**
 * Reads the page's main content with the Web Speech API.
 * Text is queued paragraph by paragraph (long single utterances get cut off in Chrome).
 */
export function ReadAloudButton({ targetId = 'main' }: { targetId?: string }) {
  const { t } = useI18n();
  const [speaking, setSpeaking] = useState(false);
  // Rendered by default (prerendered HTML included) so the layout never shifts in the
  // browsers that can speak; hidden after mount in the few that cannot.
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    setAvailable(supported());
    return () => {
      if (supported()) window.speechSynthesis.cancel();
    };
  }, []);

  if (!available) return null;

  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const start = () => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const blocks = Array.from(root.querySelectorAll<HTMLElement>('h1, h2, h3, p, li'))
      .filter((el) => el.offsetParent !== null && !el.closest('[aria-hidden="true"], [data-no-read]'))
      .map((el) => el.innerText.trim())
      .filter(Boolean);
    const voices = window.speechSynthesis.getVoices();
    const base = t.meta.speechLang.split('-')[0];
    const voice = voices.find((v) => v.lang === t.meta.speechLang) ?? voices.find((v) => v.lang.startsWith(base));
    window.speechSynthesis.cancel();
    blocks.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = t.meta.speechLang;
      if (voice) u.voice = voice;
      u.rate = 0.95;
      if (i === blocks.length - 1) u.onend = () => setSpeaking(false);
      window.speechSynthesis.speak(u);
    });
    setSpeaking(true);
  };

  return (
    <button
      type="button"
      onClick={speaking ? stop : start}
      aria-pressed={speaking}
      className="ui-text inline-flex min-h-11 items-center gap-2 rounded-full bg-panel px-4 text-[0.88rem] font-semibold text-ink hover:bg-ocean-soft"
    >
      {speaking ? <Square aria-hidden="true" className="h-4 w-4" /> : <Volume2 aria-hidden="true" className="h-4 w-4" />}
      {speaking ? t.ui.stopReading : t.ui.readAloud}
    </button>
  );
}
