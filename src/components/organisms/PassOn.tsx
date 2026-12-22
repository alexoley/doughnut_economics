import { Trash2 } from 'lucide-react';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from '../../lib/storage';
import { fmt } from '../../lib/format';
import { useWorld } from '../../store/world';
import { Button } from '../atoms/Button';
import { useExtra } from '../molecules/Extra';

const MAX = 280;
/** Thread heights at the left edge (the past) and their phase; the middle one is the visitor's. */
const THREADS = [22, 40, 58, 76, 94, 112, 130, 148];
const MINE = 85;

const thread = (y0: number, phase: number) => {
  // A gentle wave from the past (left) to the future (right), drawn with cubic curves.
  const a = 9 + (phase % 3) * 3;
  return `M0 ${y0} C120 ${y0 - a} 180 ${y0 + a} 300 ${y0} S480 ${y0 - a} 600 ${y0}`;
};

/**
 * Time-binding as a small act: write one thing you would pass on. It is kept
 * only in this browser (localStorage, with every access guarded) and can be
 * deleted at any time. The threads of light show the idea; the visitor's own
 * thread lights up once something is kept.
 */
export function PassOn() {
  const { x, xLang } = useExtra();
  const g = x.passOn;
  const uid = useId();
  const [text, setText] = useState('');
  const [kept, setKept] = useState('');
  const [status, setStatus] = useState('');

  // Storage is read after hydration: the prerendered page never knows it.
  useEffect(() => {
    const saved = readStorage(STORAGE_KEYS.passOn) ?? '';
    setKept(saved);
    setText(saved);
  }, []);

  const save = (e: FormEvent) => {
    e.preventDefault();
    const value = text.trim().slice(0, MAX);
    if (!value) return;
    const stored = writeStorage(STORAGE_KEYS.passOn, value);
    setKept(value);
    setStatus(stored ? g.saved : g.notKept);
    useWorld.getState().cheer();
  };
  const remove = () => {
    removeStorage(STORAGE_KEYS.passOn);
    setKept('');
    setText('');
    setStatus(g.removed);
  };

  const lit = kept !== '';

  return (
    <div className="mt-12 grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div>
        <p className="lead" lang={xLang}>
          {g.goal}
        </p>
        <svg
          viewBox="0 0 600 170"
          role="img"
          aria-label={fmt(g.threadsLabel, { state: lit ? g.stateKept : g.stateEmpty })}
          className="mt-6 block h-auto w-full rounded-3xl bg-[#0f2132]"
          direction="ltr"
          lang={xLang}
        >
          <defs>
            <linearGradient id={`${uid}-old`} x1="0" x2="1">
              <stop offset="0" stopColor="#f3c97a" stopOpacity="0.15" />
              <stop offset="0.55" stopColor="#f3c97a" stopOpacity="0.75" />
              <stop offset="1" stopColor="#ffe7b0" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id={`${uid}-mine`} x1="0" x2="1">
              <stop offset="0" stopColor="#ffd36a" stopOpacity="0.4" />
              <stop offset="0.6" stopColor="#fff1c4" />
              <stop offset="1" stopColor="#ffd36a" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          {THREADS.map((y, i) => (
            <path key={y} d={thread(y, i)} fill="none" stroke={`url(#${uid}-old)`} strokeWidth={1.6} strokeLinecap="round" />
          ))}
          <path
            d={thread(MINE, 1)}
            fill="none"
            stroke={lit ? `url(#${uid}-mine)` : '#8ea3b5'}
            strokeWidth={lit ? 4 : 2}
            strokeLinecap="round"
            strokeDasharray={lit ? undefined : '3 9'}
          />
          {lit && <path d={thread(MINE, 1)} fill="none" stroke="#fff6dc" strokeWidth={6} strokeLinecap="round" className="pass-on-glow" pathLength={100} />}
          <g className="ui-text" fontSize={13} fontWeight={700} fill="#e9eef3">
            <text x={12} y={164}>
              {g.past}
            </text>
            <text x={588} y={164} textAnchor="end">
              {g.future}
            </text>
            <text x={300} y={MINE - 12} textAnchor="middle" fill={lit ? '#ffe7b0' : '#b8c6d2'}>
              {g.yours}
            </text>
          </g>
        </svg>
      </div>

      <form onSubmit={save} className="rounded-3xl bg-surface p-6 ring-1 ring-line">
        <label htmlFor={`${uid}-text`} className="ui-text block font-bold" lang={xLang}>
          {g.label}
        </label>
        <p id={`${uid}-hint`} className="mt-1 text-[0.9rem] text-ink-2" lang={xLang}>
          {fmt(g.hint, { max: MAX })}
        </p>
        <textarea
          id={`${uid}-text`}
          value={text}
          maxLength={MAX}
          rows={4}
          onChange={(e) => setText(e.target.value)}
          aria-describedby={`${uid}-hint ${uid}-count ${uid}-privacy`}
          className="mt-3 block w-full rounded-xl bg-bg p-3 text-[1rem] ring-1 ring-line focus:ring-2 focus:ring-ink focus:outline-none"
        />
        <p id={`${uid}-count`} className="ui-text mt-1 text-end text-[0.8rem] text-ink-2 tabular-nums" lang={xLang}>
          {fmt(g.count, { n: text.length, max: MAX })}
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Button type="submit" variant="primary" aria-disabled={!text.trim() || undefined}>
            <span lang={xLang}>{g.save}</span>
          </Button>
          {lit && (
            <Button onClick={remove}>
              <Trash2 aria-hidden="true" className="h-4 w-4" />
              <span lang={xLang}>{g.remove}</span>
            </Button>
          )}
        </div>
        <p className="ui-text mt-3 min-h-[1.5em] text-[0.9rem] font-semibold" role="status" lang={xLang}>
          {status}
        </p>
        {lit && (
          <blockquote className="mt-2 border-s-4 border-dough ps-4 text-[1.05rem] italic">
            <p>{kept}</p>
          </blockquote>
        )}
        <p id={`${uid}-privacy`} className="mt-4 text-[0.85rem] text-ink-2" lang={xLang}>
          {g.privacy}
        </p>
      </form>
    </div>
  );
}
