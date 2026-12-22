import { Pause, Play, Square, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';

type Status = 'idle' | 'speaking' | 'paused';

function supported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

/** A voice for the page language: the exact locale first, then any voice of the same language. */
export function pickVoice(voices: readonly SpeechSynthesisVoice[], speechLang: string): SpeechSynthesisVoice | undefined {
  const norm = (s: string) => s.replace('_', '-').toLowerCase();
  const want = norm(speechLang);
  const base = want.split('-')[0];
  return voices.find((v) => norm(v.lang) === want) ?? voices.find((v) => norm(v.lang).split('-')[0] === base);
}

/** Chrome fills the voice list asynchronously: wait for it briefly when it is still empty. */
function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  return new Promise((resolve) => {
    let timer = 0;
    const done = () => {
      window.clearTimeout(timer);
      synth.removeEventListener?.('voiceschanged', done);
      resolve(synth.getVoices());
    };
    timer = window.setTimeout(done, 1500);
    synth.addEventListener?.('voiceschanged', done);
  });
}

/**
 * Reads the page's main content with the Web Speech API, with pause and stop.
 * Text is queued paragraph by paragraph (long single utterances get cut off in Chrome).
 * Without a voice for the page language it says so instead of reading with a wrong one.
 */
export function ReadAloudButton({ targetId = 'main' }: { targetId?: string }) {
  const { t } = useI18n();
  const [status, setStatus] = useState<Status>('idle');
  const [note, setNote] = useState('');
  // Rendered by default (prerendered HTML included) so the layout never shifts in the
  // browsers that can speak; hidden after mount in the few that cannot.
  const [available, setAvailable] = useState(true);
  const main = useRef<HTMLButtonElement>(null);
  // Each reading gets a number, so callbacks from a stopped one are ignored.
  const run = useRef(0);

  useEffect(() => {
    const ok = supported();
    setAvailable(ok);
    // Asking once makes Chrome start loading its voices before the first click.
    if (ok) window.speechSynthesis.getVoices();
    return () => {
      run.current++;
      if (supported()) window.speechSynthesis.cancel();
    };
  }, []);

  if (!available) return null;

  const speak = (voices: SpeechSynthesisVoice[], id: number) => {
    if (id !== run.current) return;
    const voice = pickVoice(voices, t.meta.speechLang);
    if (!voice) {
      setNote(t.chrome.noVoice);
      return;
    }
    const root = document.getElementById(targetId);
    if (!root) return;
    const blocks = Array.from(root.querySelectorAll<HTMLElement>('h1, h2, h3, p, li'))
      .filter((el) => el.offsetParent !== null && !el.closest('[aria-hidden="true"], [data-no-read]'))
      .map((el) => el.innerText.trim())
      .filter(Boolean);
    if (!blocks.length) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const finish = () => {
      if (id === run.current) setStatus('idle');
    };
    blocks.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = t.meta.speechLang;
      u.voice = voice;
      u.rate = 0.95;
      u.onerror = finish;
      if (i === blocks.length - 1) u.onend = finish;
      synth.speak(u);
    });
    setStatus('speaking');
  };

  const start = () => {
    const id = ++run.current;
    setNote('');
    const voices = window.speechSynthesis.getVoices();
    // Speak inside the click when the voices are known: iOS only lets a user gesture start speech.
    if (voices.length) speak(voices, id);
    else void loadVoices().then((v) => speak(v, id));
  };

  const pauseOrResume = () => {
    if (status === 'idle') return start();
    if (status === 'speaking') {
      window.speechSynthesis.pause();
      setStatus('paused');
    } else {
      window.speechSynthesis.resume();
      setStatus('speaking');
    }
  };

  const stop = () => {
    run.current++;
    window.speechSynthesis.cancel();
    setStatus('idle');
    // The stop button disappears: keep focus on the control that stays.
    main.current?.focus();
  };

  const button =
    'ui-text inline-flex min-h-11 items-center gap-2 rounded-full bg-panel px-4 text-[0.88rem] font-semibold text-ink hover:bg-ocean-soft';
  const Icon = status === 'speaking' ? Pause : status === 'paused' ? Play : Volume2;
  const label = status === 'speaking' ? t.chrome.pauseReading : status === 'paused' ? t.chrome.resumeReading : t.ui.readAloud;

  return (
    <>
      <button ref={main} type="button" onClick={pauseOrResume} className={button}>
        <Icon aria-hidden="true" className="h-4 w-4" />
        {label}
      </button>
      {status !== 'idle' && (
        <button type="button" onClick={stop} className={button}>
          <Square aria-hidden="true" className="h-4 w-4" />
          {t.ui.stopReading}
        </button>
      )}
      {/* Always in the accessibility tree (so the message is announced), visible only with a message. */}
      <p role="status" className={note ? 'ui-text prose-width basis-full text-[0.88rem] text-ink-2' : 'sr-only'}>
        {note}
      </p>
    </>
  );
}
