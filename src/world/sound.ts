import type { CeilingId, NeedId } from '../content/types';
import { CEILING_ORDER, NEED_ORDER } from '../data/doughnut';
import { useWorld, type WorldState } from '../store/world';

/*
 * Procedural sound, off by default and loaded only after the visitor turns it
 * on. Short, soft tones with no loops: a pluck when a dimension is chosen, a
 * rising chord when something is completed. Every sound accompanies a change
 * that is already shown as text.
 */

/** Major pentatonic from C4 over two octaves (Hz): any two notes sound well together. */
const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let unsubscribe: (() => void) | null = null;

/** Quiet on purpose, with a perceptual curve for the volume slider. */
const gainFor = (volume: number) => 0.22 * volume * volume;

function audio(): AudioContext | null {
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
  } catch {
    return null;
  }
  master = ctx.createGain();
  master.gain.value = gainFor(useWorld.getState().volume);
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq: number, delay: number, length: number, type: OscillatorType, level: number): void {
  const c = audio();
  if (!c || !master) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const env = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(level, t + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(env).connect(master);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

function pluck(freq: number): void {
  tone(freq, 0, 0.7, 'triangle', 0.6);
  tone(freq * 2, 0, 0.3, 'sine', 0.12);
}

function chord(): void {
  [0, 2, 4, 7].forEach((n, i) => tone(PENTA[n], i * 0.11, 0.9, 'triangle', 0.42));
}

function onChange(s: WorldState, prev: WorldState): void {
  if (master && ctx && s.volume !== prev.volume) master.gain.setTargetAtTime(gainFor(s.volume), ctx.currentTime, 0.05);
  if (s.sound !== prev.sound) {
    if (s.sound) {
      void audio()?.resume();
      pluck(PENTA[5]);
    } else void ctx?.suspend();
    return;
  }
  if (!s.sound || document.hidden) return;
  const sel = s.selection;
  if (sel && sel !== prev.selection) {
    // Needs ring higher, boundaries an octave lower: the two rings are told apart by ear too.
    if (sel.kind === 'need') pluck(PENTA[NEED_ORDER.indexOf(sel.id as NeedId) % PENTA.length]);
    else pluck(PENTA[CEILING_ORDER.indexOf(sel.id as CeilingId)] / 2);
  }
  if (s.celebrate !== prev.celebrate) chord();
  if (s.figureKey !== prev.figureKey) {
    tone(PENTA[9], 0, 0.5, 'sine', 0.16);
    tone(PENTA[9] * 1.006, 0.02, 0.5, 'sine', 0.16);
  }
}

/** Start listening to the world; called when the visitor turns sound on (a click, so audio may start). */
export function startSound(): void {
  if (unsubscribe || typeof window === 'undefined') return;
  unsubscribe = useWorld.subscribe(onChange);
  if (useWorld.getState().sound) {
    void audio()?.resume();
    pluck(PENTA[5]);
  }
}
