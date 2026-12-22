import type { ViewId } from '../store/world';

/**
 * Registry of "windows" into the world. Pages place <WorldStage> boxes; the
 * single 3D canvas lives in whichever stage is most visible and moves (as a DOM
 * node, keeping its WebGL context) when another stage takes over.
 */
export interface StageEntry {
  id: string;
  el: HTMLElement;
  slot: HTMLElement;
  view: ViewId;
  /** Share of the stage inside the viewport, 0–1. */
  ratio: number;
  /** Horizontal shift of the world inside the stage, as a fraction of its width (−0.5…0.5). */
  shiftX: number;
  /** Vertical shift (positive = up), as a fraction of its height. */
  shiftY: number;
  /** The home page's scroll story: the camera follows the store's storyProgress. */
  story: boolean;
}

const stages = new Map<string, StageEntry>();
const listeners = new Set<() => void>();
let primaryId: string | null = null;

function emit() {
  for (const l of listeners) l();
}

function choosePrimary(): void {
  const current = primaryId ? stages.get(primaryId) : undefined;
  let best: StageEntry | undefined;
  for (const s of stages.values()) if (!best || s.ratio > best.ratio) best = s;
  // Keep the current host unless another stage is clearly more visible: no ping-pong at the boundary.
  if (current && current.ratio > 0.05 && (!best || best.ratio < current.ratio + 0.15)) return;
  const next = best && best.ratio > 0.05 ? best.id : current && current.ratio > 0 ? current.id : null;
  if (next !== primaryId) {
    primaryId = next;
    emit();
  }
}

export function registerStage(entry: StageEntry): () => void {
  stages.set(entry.id, entry);
  choosePrimary();
  emit();
  return () => {
    stages.delete(entry.id);
    if (primaryId === entry.id) primaryId = null;
    choosePrimary();
    emit();
  };
}

export function updateStage(id: string, patch: Partial<Pick<StageEntry, 'ratio' | 'view' | 'shiftX' | 'shiftY' | 'story'>>): void {
  const s = stages.get(id);
  if (!s) return;
  Object.assign(s, patch);
  if (patch.ratio !== undefined) choosePrimary();
  if (patch.view !== undefined || patch.shiftX !== undefined || patch.story !== undefined) emit();
}

export function primaryStage(): StageEntry | null {
  return primaryId ? (stages.get(primaryId) ?? null) : null;
}

export function stageCount(): number {
  return stages.size;
}

export function subscribeStages(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
