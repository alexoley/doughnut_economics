import { arc } from 'd3-shape';
import { CEILING_ORDER, NEED_ORDER } from '../data/doughnut';
import type { CeilingId, NeedId } from '../content/types';

/** Shared geometry for the interactive chart and the hero mark (viewBox 600×600). */
export const SIZE = 600;
export const C = SIZE / 2;
export const R = {
  hole: 70,
  needInner: 74,
  needOuter: 150,
  shortfallOuter: 102,
  foundation: 152,
  ceiling: 212,
  ceilInner: 216,
  ceilOuter: 270,
  overshootOuter: 294,
};

export type SegmentKind = 'need' | 'ceiling';

export interface Segment {
  kind: SegmentKind;
  id: NeedId | CeilingId;
  index: number;
  startAngle: number;
  endAngle: number;
  path: string;
  /** Icon centre, relative to the chart centre. */
  cx: number;
  cy: number;
}

const PAD = 0.012;

/*
 * Every coordinate is rounded to 0.01 px. Node (prerender) and browsers can differ
 * in the last digit of Math.sin/cos; unrounded values would make the prerendered
 * SVG differ from the hydrated one.
 */
const DIGITS = 2;
const round = (n: number) => Math.round(n * 100) / 100;

function makeSegments<T extends NeedId | CeilingId>(
  ids: T[],
  kind: SegmentKind,
  inner: number,
  outer: number,
  offset: number,
): Segment[] {
  const step = (Math.PI * 2) / ids.length;
  const gen = arc<unknown>().innerRadius(inner).outerRadius(outer).padAngle(PAD).cornerRadius(4).digits(DIGITS);
  return ids.map((id, i) => {
    const startAngle = i * step - step / 2;
    const endAngle = startAngle + step;
    const mid = (startAngle + endAngle) / 2;
    const r = (inner + outer) / 2;
    return {
      kind,
      id,
      index: offset + i,
      startAngle,
      endAngle,
      path: gen({ startAngle, endAngle } as never) ?? '',
      // d3 angles start at 12 o'clock and run clockwise.
      cx: round(Math.sin(mid) * r),
      cy: round(-Math.cos(mid) * r),
    };
  });
}

export const NEED_SEGMENTS = makeSegments(NEED_ORDER, 'need', R.needInner, R.needOuter, 0);
export const CEILING_SEGMENTS = makeSegments(CEILING_ORDER, 'ceiling', R.ceilInner, R.ceilOuter, NEED_ORDER.length);
export const ALL_SEGMENTS = [...NEED_SEGMENTS, ...CEILING_SEGMENTS];

export function wedgePath(seg: Segment, inner: number, outer: number): string {
  return (
    arc<unknown>()
      .innerRadius(inner)
      .outerRadius(outer)
      .padAngle(PAD * 3)
      .cornerRadius(3)
      .digits(DIGITS)({ startAngle: seg.startAngle, endAngle: seg.endAngle } as never) ?? ''
  );
}

export function ringPath(inner: number, outer: number): string {
  return arc<unknown>().innerRadius(inner).outerRadius(outer).digits(DIGITS)({ startAngle: 0, endAngle: Math.PI * 2 } as never) ?? '';
}
