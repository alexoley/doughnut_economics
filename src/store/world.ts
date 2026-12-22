import { create } from 'zustand';
import type { ShapeId } from '../world/shapes';
import { CEILING_ORDER, NEED_ORDER } from '../data/doughnut';
import { boundaryOvershoot, dimensionShortfall, type DataYear } from '../content/facts';
import type { AudienceId, CeilingId, GraphicsChoice, NeedId } from '../content/types';
import { readStorage, writeStorage } from '../lib/storage';

/**
 * One store drives both layers. A DOM button and a click on the 3D world call the
 * same actions, so "Water" chosen from a list and "Water" clicked in the scene are
 * the same event. Nothing here touches the DOM or WebGL.
 */

/** 1 = 2D (SVG), 2 = standard 3D, 3 = full 3D with post-processing. Level 0 (no JS) never reaches the store. */
export type GraphicsLevel = 1 | 2 | 3;

/** Named camera positions in the one shared world. */
export type ViewId =
  | 'orbit'
  | 'hole'
  | 'shell'
  | 'dough'
  | 'what'
  | 'why'
  | 'forYou'
  | 'sandbox'
  | 'count'
  | 'proof'
  | 'skeptic'
  | 'act'
  | 'about';

export type Selection = { kind: 'need'; id: NeedId } | { kind: 'ceiling'; id: CeilingId } | null;

/** What the world shows: share of people in shortfall per social dimension, overshoot per boundary. */
export interface WorldCondition {
  shortfall: Record<NeedId, number>;
  overshoot: Record<CeilingId, number>;
}

export function conditionFromData(year: DataYear): WorldCondition {
  return {
    shortfall: Object.fromEntries(NEED_ORDER.map((id) => [id, dimensionShortfall(id, year)])) as Record<NeedId, number>,
    overshoot: Object.fromEntries(CEILING_ORDER.map((id) => [id, boundaryOvershoot(id, year)])) as Record<CeilingId, number>,
  };
}

/** The world as the latest data describe it (2021–2022). */
export const CONDITION_2022 = conditionFromData(2022);

/** Which parts of the doughnut exist (for "Build the doughnut"); null = the whole world. */
export interface BuiltParts {
  needs: NeedId[];
  ceilings: CeilingId[];
}

const GRAPHICS_KEY = 'doughnut.graphics';
const SOUND_KEY = 'doughnut.sound';
const VOLUME_KEY = 'doughnut.volume';

function readChoice(): GraphicsChoice {
  const v = typeof window === 'undefined' ? null : readStorage(GRAPHICS_KEY);
  return v === 'light' || v === 'standard' || v === 'max' || v === 'auto' ? v : 'auto';
}

export interface WorldState {
  /* Graphics */
  graphicsChoice: GraphicsChoice;
  /** What "auto" currently picks: starts from device hints, lowered when frames drop. */
  autoLevel: GraphicsLevel;
  /** False until detection ran in the browser (the prerendered HTML always shows 2D). */
  detected: boolean;
  /** WebGL2 missing, context lost or a shader failed: 3D is off for this visit. */
  failed: boolean;
  /** The 3D layer has drawn its first frame. */
  ready: boolean;
  /** The stage that currently holds the 3D canvas. */
  activeStage: string | null;

  /* Motion and sound */
  paused: boolean;
  reducedMotion: boolean;
  theme: 'light' | 'dark';
  sound: boolean;
  volume: number;

  /* What the world shows */
  view: ViewId;
  /** 0–1 progress through the home page's scroll story. */
  storyProgress: number;
  condition: WorldCondition;
  selection: Selection;
  built: BuiltParts | null;
  /** Skeptic page: the world stops and the light goes flat. */
  calm: boolean;
  audience: AudienceId | null;
  /** Bumped when the visitor completes something; the scene answers with a burst. */
  celebrate: number;
  /** A shape the particles gather into on request (the "how to count" chain); bumped `figureKey` replays it. */
  figure: ShapeId | null;
  figureKey: number;

  setGraphicsChoice: (c: GraphicsChoice) => void;
  setDetected: (autoLevel: GraphicsLevel, webgl: boolean) => void;
  degrade: () => void;
  fail: () => void;
  setReady: (ready: boolean) => void;
  setPaused: (paused: boolean) => void;
  setSound: (on: boolean) => void;
  setVolume: (v: number) => void;
  select: (s: Selection) => void;
  setCondition: (c: WorldCondition) => void;
  setBuilt: (b: BuiltParts | null) => void;
  setScene: (s: Partial<Pick<WorldState, 'view' | 'calm' | 'audience' | 'storyProgress'>>) => void;
  cheer: () => void;
  showFigure: (f: ShapeId | null) => void;
}

export const useWorld = create<WorldState>((set, get) => ({
  graphicsChoice: 'auto',
  autoLevel: 2,
  detected: false,
  failed: false,
  ready: false,
  activeStage: null,
  paused: false,
  reducedMotion: false,
  theme: 'light',
  sound: false,
  volume: 0.5,
  view: 'orbit',
  storyProgress: 0,
  condition: CONDITION_2022,
  selection: null,
  built: null,
  calm: false,
  audience: null,
  celebrate: 0,
  figure: null,
  figureKey: 0,

  setGraphicsChoice: (graphicsChoice) => {
    writeStorage(GRAPHICS_KEY, graphicsChoice);
    set({ graphicsChoice });
  },
  setDetected: (autoLevel, webgl) => set({ autoLevel, detected: true, failed: !webgl, graphicsChoice: readChoice() }),
  degrade: () => {
    const { autoLevel } = get();
    if (autoLevel > 1) set({ autoLevel: (autoLevel - 1) as GraphicsLevel });
  },
  fail: () => set({ failed: true, ready: false }),
  setReady: (ready) => set({ ready }),
  setPaused: (paused) => set({ paused }),
  setSound: (sound) => {
    writeStorage(SOUND_KEY, sound ? '1' : '0');
    set({ sound });
  },
  setVolume: (volume) => {
    writeStorage(VOLUME_KEY, String(volume));
    set({ volume });
  },
  select: (selection) => set({ selection }),
  setCondition: (condition) => set({ condition }),
  setBuilt: (built) => set({ built }),
  setScene: (s) => set(s),
  cheer: () => set((st) => ({ celebrate: st.celebrate + 1 })),
  showFigure: (figure) => set((st) => ({ figure, figureKey: st.figureKey + 1 })),
}));

/** Restore sound settings saved in this browser (sound itself stays off until the visitor turns it on). */
export function restoreSoundSettings(): void {
  const v = Number(readStorage(VOLUME_KEY));
  if (Number.isFinite(v) && v >= 0 && v <= 1 && readStorage(VOLUME_KEY) !== null) useWorld.setState({ volume: v });
}

/** The level actually shown. A manual choice beats "auto"; a failure beats everything. */
export function effectiveLevel(s: Pick<WorldState, 'graphicsChoice' | 'autoLevel' | 'detected' | 'failed'>): GraphicsLevel {
  if (!s.detected || s.failed) return 1;
  switch (s.graphicsChoice) {
    case 'light':
      return 1;
    case 'standard':
      return 2;
    case 'max':
      return 3;
    default:
      return s.autoLevel;
  }
}

export const useGraphicsLevel = () => useWorld((s) => effectiveLevel(s));

export function sameSelection(a: Selection, b: Selection): boolean {
  if (!a || !b) return a === b;
  return a.kind === b.kind && a.id === b.id;
}
