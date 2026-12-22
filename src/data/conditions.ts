import {
  Briefcase,
  Droplet,
  DropletOff,
  Equal,
  EqualNot,
  Hospital,
  House,
  Lightbulb,
  LightbulbOff,
  Megaphone,
  MegaphoneOff,
  School,
  ShieldCheck,
  ShieldOff,
  UserX,
  Users,
  Utensils,
  UtensilsCrossed,
  Wifi,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import type { IndicatorId } from '../content/facts';
import type { NeedId } from '../content/types';

/**
 * How the hole explorer pictures each need: one indicator drawn as 100 squares,
 * and a condition in place or missing (a light on or off, a tap running or dry).
 * Conditions, never people.
 */
export interface Condition {
  indicator: IndicatorId;
  /** 'share': a share of a group of people; 'index': a score that is not a share of people. */
  kind: 'share' | 'index';
  met: LucideIcon;
  /** The same icon as `met` when no "off" version exists: the square is then drawn faded. */
  missing: LucideIcon;
}

/** Indicators that are scores out of 100, not shares of people: shown as "35 / 100", never "35%". */
export const INDEX_INDICATORS: ReadonlySet<IndicatorId> = new Set<IndicatorId>(['genderGap']);

/** A social indicator's value as text: "37%" for a share, "35 / 100" for an index. */
export function socialValue(id: IndicatorId, v: number, format: (n: number) => string): string {
  return INDEX_INDICATORS.has(id) ? `${format(v)} / 100` : `${format(v)}%`;
}

export const NEED_CONDITION: Record<NeedId, Condition> = {
  food: { indicator: 'undernourished', kind: 'share', met: Utensils, missing: UtensilsCrossed },
  health: { indicator: 'healthCoverage', kind: 'share', met: Hospital, missing: Hospital },
  education: { indicator: 'secondary', kind: 'share', met: School, missing: School },
  incomeWork: { indicator: 'neet', kind: 'share', met: Briefcase, missing: Briefcase },
  water: { indicator: 'drinkingWater', kind: 'share', met: Droplet, missing: DropletOff },
  energy: { indicator: 'electricity', kind: 'share', met: Lightbulb, missing: LightbulbOff },
  connectivity: { indicator: 'internet', kind: 'share', met: Wifi, missing: WifiOff },
  housing: { indicator: 'slums', kind: 'share', met: House, missing: House },
  equality: { indicator: 'genderGap', kind: 'index', met: Equal, missing: EqualNot },
  socialCohesion: { indicator: 'socialSupport', kind: 'share', met: Users, missing: UserX },
  politicalVoice: { indicator: 'autocracy', kind: 'share', met: Megaphone, missing: MegaphoneOff },
  peaceJustice: { indicator: 'homicide', kind: 'share', met: ShieldCheck, missing: ShieldOff },
};
