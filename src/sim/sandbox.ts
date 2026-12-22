import type { CeilingId, NeedId } from '../content/types';
import { CEILING_ORDER, NEED_ORDER } from '../data/doughnut';

/**
 * "Hold the balance": a game model, not a forecast. Every number in this file
 * is illustrative, and the page shows all of them under "How it works".
 * Pure functions: the same input always gives the same result.
 *
 * Social side: the share of people below the foundation in each dimension
 * (0–1). A lever closes a share of the remaining gap, so the levers multiply
 * and the last people are the hardest to reach.
 * Ecological side: overshoot beyond each boundary (0.5 = 50% beyond,
 * negative = inside). Levers add or remove a fixed amount.
 * Budget: illustrative units per year. A deficit deeper than the scenario's
 * room to borrow strains the economy and pushes some shortfalls back up.
 */

export const LEVERS = ['housing', 'energy', 'transport', 'food', 'repair', 'care', 'taxes', 'nature'] as const;
export type LeverId = (typeof LEVERS)[number];
/** Lever settings run 0 (off) to 4 (strongest). */
export const LEVEL_MAX = 4;
/**
 * Share of a lever's full effect at each setting. Costs grow in equal steps,
 * effects do not: the first steps reach the people and places easiest to reach.
 */
export const STEP_EFFECT = [0, 0.4, 0.7, 0.9, 1] as const;
export type Levels = Record<LeverId, number>;

export const SCENARIOS = ['rich', 'low', 'city', 'crisis'] as const;
export type ScenarioId = (typeof SCENARIOS)[number];

export const EVENTS = ['none', 'drought', 'prices', 'tech'] as const;
export type EventId = (typeof EVENTS)[number];

/** Consequences the game names on top of each lever's own losers. */
export type ConsequenceId = 'debt' | 'overDebt' | 'capitalFlight' | 'farmland';

/** Political voice, and peace and justice, depend on institutions no budget lever can buy: the game leaves them as they are. */
export const UNMODELED_NEEDS: NeedId[] = ['politicalVoice', 'peaceJustice'];
export const MODELED_NEEDS: NeedId[] = NEED_ORDER.filter((n) => !UNMODELED_NEEDS.includes(n));

/** "Inside" means at most this share of people short in every modelled dimension (the real target is zero)… */
export const SHORTFALL_TARGET = 0.05;
/** …no boundary overshot, and a deficit no deeper than the room to borrow. */
export const OVERSHOOT_TARGET = 0;

export interface Scenario {
  shortfall: Record<NeedId, number>;
  overshoot: Record<CeilingId, number>;
  /** Budget balance before any lever moves. */
  budget: number;
  /** How deep a deficit can go before it starts to hurt. */
  room: number;
  /** Multiplies every lever's cost: services cost less where wages and prices are lower. */
  costScale: number;
  /** Multiplies tax revenue: the same tax raises more where incomes are higher. */
  taxScale: number;
  /** Multiplies every lever's social reach (up to 95%): where basic services are missing, the first pipe or clinic reaches many people. */
  reach: number;
}

export interface Lever {
  /** Share of the remaining gap closed at the strongest setting. */
  social: Partial<Record<NeedId, number>>;
  /** Change of overshoot at the strongest setting (negative = less pressure). */
  eco: Partial<Record<CeilingId, number>>;
  /** Budget change at the strongest setting (negative = it costs money). */
  budget: number;
}

export const SCENARIO_DATA: Record<ScenarioId, Scenario> = {
  rich: {
    shortfall: { food: 0.03, health: 0.04, education: 0.05, incomeWork: 0.12, water: 0.02, energy: 0.06, connectivity: 0.12, housing: 0.14, equality: 0.22, socialCohesion: 0.15, politicalVoice: 0.05, peaceJustice: 0.1 },
    overshoot: { climate: 1.4, oceanAcid: 0.2, chemical: 0.75, nitrogenPhosphorus: 0.9, freshwater: 0.25, land: 0.45, biodiversity: 0.9, airPollution: 0.15, ozone: -0.5 },
    budget: 0.5,
    room: 1.2,
    costScale: 1,
    taxScale: 1.5,
    reach: 1,
  },
  low: {
    shortfall: { food: 0.22, health: 0.3, education: 0.25, incomeWork: 0.35, water: 0.3, energy: 0.35, connectivity: 0.4, housing: 0.35, equality: 0.3, socialCohesion: 0.2, politicalVoice: 0.45, peaceJustice: 0.4 },
    overshoot: { climate: -0.6, oceanAcid: -0.3, chemical: -0.5, nitrogenPhosphorus: 0.1, freshwater: -0.1, land: 0.3, biodiversity: 0.35, airPollution: 0.3, ozone: -0.5 },
    budget: 0,
    room: 1.2,
    costScale: 0.4,
    taxScale: 0.6,
    reach: 1.6,
  },
  city: {
    shortfall: { food: 0.05, health: 0.06, education: 0.06, incomeWork: 0.14, water: 0.03, energy: 0.08, connectivity: 0.2, housing: 0.28, equality: 0.26, socialCohesion: 0.18, politicalVoice: 0.1, peaceJustice: 0.15 },
    overshoot: { climate: 1.2, oceanAcid: 0.15, chemical: 0.6, nitrogenPhosphorus: 0.4, freshwater: 0.25, land: 0.4, biodiversity: 0.6, airPollution: 0.5, ozone: -0.5 },
    budget: 0.3,
    room: 1.0,
    costScale: 0.6,
    taxScale: 0.9,
    reach: 1.1,
  },
  crisis: {
    shortfall: { food: 0.1, health: 0.14, education: 0.12, incomeWork: 0.28, water: 0.06, energy: 0.16, connectivity: 0.1, housing: 0.15, equality: 0.3, socialCohesion: 0.26, politicalVoice: 0.2, peaceJustice: 0.25 },
    overshoot: { climate: 0.9, oceanAcid: 0.1, chemical: 0.5, nitrogenPhosphorus: 0.6, freshwater: 0.25, land: 0.35, biodiversity: 0.6, airPollution: 0.3, ozone: -0.5 },
    budget: -0.5,
    room: 1.7,
    costScale: 0.8,
    taxScale: 1.1,
    reach: 1.2,
  },
};

export const LEVER_DATA: Record<LeverId, Lever> = {
  housing: {
    social: { housing: 0.9, water: 0.5, energy: 0.3, socialCohesion: 0.25, incomeWork: 0.2, equality: 0.15, health: 0.15 },
    eco: { climate: 0.3, land: 0.2 },
    budget: -1.0,
  },
  energy: {
    social: { energy: 0.9, incomeWork: 0.25, health: 0.1 },
    eco: { climate: -0.9, airPollution: -0.5, land: 0.1 },
    budget: -1.0,
  },
  transport: {
    social: { connectivity: 0.9, incomeWork: 0.15, socialCohesion: 0.15, equality: 0.1, health: 0.1 },
    eco: { climate: -0.35, airPollution: -0.4 },
    budget: -0.8,
  },
  food: {
    social: { food: 0.85, health: 0.15 },
    eco: { nitrogenPhosphorus: -0.9, biodiversity: -0.35, land: -0.3, chemical: -0.25, climate: -0.2, freshwater: -0.2 },
    budget: -0.4,
  },
  repair: {
    social: { incomeWork: 0.3, connectivity: 0.1 },
    eco: { chemical: -0.7, climate: -0.1, land: -0.05 },
    budget: -0.15,
  },
  care: {
    social: { education: 0.9, health: 0.85, socialCohesion: 0.6, equality: 0.3, food: 0.3, incomeWork: 0.3 },
    eco: { climate: 0.1 },
    budget: -1.4,
  },
  taxes: {
    social: { equality: 0.75, incomeWork: 0.5, socialCohesion: 0.35, food: 0.15 },
    eco: { climate: -0.2 },
    budget: 2,
  },
  nature: {
    social: { water: 0.5 },
    eco: { biodiversity: -0.9, land: -0.55, freshwater: -0.45, climate: -0.2, nitrogenPhosphorus: -0.2 },
    budget: -0.5,
  },
};

/* The rules that link levers to each other. Each is listed on the page. */

/** The ocean takes up carbon dioxide: acidification moves by this share of any change in climate overshoot. */
export const OCEAN_FOLLOWS_CLIMATE = 0.3;
/** Clean energy at full strength removes this share of the climate cost of new homes and services. */
export const CLEAN_BUILD = 0.8;
/** At the strongest tax setting this share of the extra revenue leaves with capital. */
export const CAPITAL_FLIGHT = 0.25;
/** Nature protection at setting 3 or 4 with food policy at 0 or 1 takes farmland: food shortfall rises by this much at setting 4 (half at 3). */
export const FARMLAND = 0.05;
/** Each unit of deficit beyond the room to borrow raises shortfalls in income and work, health and education by this share, plus a tenth of it in points. */
export const STRAIN = 0.6;
export const STRAINED_NEEDS: NeedId[] = ['incomeWork', 'health', 'education'];

export interface ShockEvent {
  social: Partial<Record<NeedId, number>>;
  eco: Partial<Record<CeilingId, number>>;
  budget: number;
  /** Levers that soften the shock: the share they absorb at the strongest setting (together at most 90%). */
  softenedBy: Partial<Record<LeverId, number>>;
}

export const SHOCKS: Record<'drought' | 'prices', ShockEvent> = {
  drought: {
    social: { water: 0.1, food: 0.08, health: 0.03 },
    eco: { freshwater: 0.3, biodiversity: 0.1, land: 0.05 },
    budget: -0.3,
    softenedBy: { nature: 0.5, food: 0.35 },
  },
  prices: {
    social: { energy: 0.1, food: 0.06, incomeWork: 0.05, equality: 0.03 },
    eco: {},
    budget: -0.5,
    softenedBy: { energy: 0.5, care: 0.25, taxes: 0.15 },
  },
};
/** A new clean technology: clean energy cuts this much more pressure and costs this share of the usual price. */
export const TECH = { effect: 1.4, cost: 0.6 };

export interface SandboxInput {
  scenario: ScenarioId;
  levels: Levels;
  event: EventId;
}

export type Hint =
  | { kind: 'need'; id: NeedId; lever: LeverId | null }
  | { kind: 'ceiling'; id: CeilingId; lever: LeverId | null }
  | { kind: 'budget'; lever: LeverId | null }
  | null;

export interface SandboxResult {
  shortfall: Record<NeedId, number>;
  overshoot: Record<CeilingId, number>;
  budget: number;
  room: number;
  /** How far the deficit goes beyond the room to borrow (0 if it doesn't). */
  overflow: number;
  needsMet: number;
  needsTotal: number;
  ceilingsKept: number;
  ceilingsTotal: number;
  budgetOk: boolean;
  inside: boolean;
  /** Levers in use, strongest first: each has losers. */
  levers: LeverId[];
  /** Extra consequences of this combination. */
  consequences: ConsequenceId[];
  /** The dimension furthest from its target and the lever that helps it most, or the budget when only it fails. */
  hint: Hint;
}

export const DEFAULT_LEVELS: Levels = Object.fromEntries(LEVERS.map((l) => [l, 0])) as Levels;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number) => Math.round(v * 1e6) / 1e6;
const level = (levels: Levels, l: LeverId) => clamp(Math.round(levels[l] ?? 0), 0, LEVEL_MAX);

/** Budget effect of one lever at one setting. */
export function leverBudget(lever: LeverId, setting: number, scenario: ScenarioId, event: EventId): number {
  const sc = SCENARIO_DATA[scenario];
  const s = clamp(Math.round(setting), 0, LEVEL_MAX);
  const t = s / LEVEL_MAX;
  if (lever === 'taxes') return LEVER_DATA.taxes.budget * sc.taxScale * t * (s === LEVEL_MAX ? 1 - CAPITAL_FLIGHT : 1);
  const tech = lever === 'energy' && event === 'tech' ? TECH.cost : 1;
  return LEVER_DATA[lever].budget * sc.costScale * tech * t;
}

export function simulate({ scenario, levels, event }: SandboxInput): SandboxResult {
  const sc = SCENARIO_DATA[scenario];
  const t = (l: LeverId) => STEP_EFFECT[level(levels, l)];

  // Budget first: a deficit beyond the room to borrow strains the social side.
  let budget = sc.budget;
  for (const l of LEVERS) budget += leverBudget(l, level(levels, l), scenario, event);
  const shock = event === 'drought' || event === 'prices' ? SHOCKS[event] : null;
  let hit = 0;
  if (shock) {
    let soft = 0;
    for (const [l, k] of Object.entries(shock.softenedBy) as Array<[LeverId, number]>) soft += k * t(l);
    hit = 1 - Math.min(soft, 0.9);
    budget += shock.budget * hit;
  }
  const overflow = Math.max(0, -sc.room - budget);

  // Social side: each lever closes a share of what is left.
  const shortfall = { ...sc.shortfall };
  for (const n of MODELED_NEEDS) {
    let s = sc.shortfall[n];
    for (const l of LEVERS) {
      const r = LEVER_DATA[l].social[n];
      if (r) s *= 1 - Math.min(0.95, r * sc.reach) * t(l);
    }
    shortfall[n] = s;
  }
  const farmland = level(levels, 'nature') >= 3 && level(levels, 'food') <= 1;
  if (farmland) shortfall.food += (FARMLAND * (level(levels, 'nature') - 2)) / 2;

  // Ecological side: levers add or remove pressure.
  const overshoot = { ...sc.overshoot };
  let climateChange = 0;
  for (const l of LEVERS) {
    for (const [c, d] of Object.entries(LEVER_DATA[l].eco) as Array<[CeilingId, number]>) {
      let delta = d * t(l);
      if (l === 'energy' && event === 'tech') delta *= TECH.effect;
      if (c === 'climate' && delta > 0) delta *= 1 - CLEAN_BUILD * t('energy');
      overshoot[c] += delta;
      if (c === 'climate') climateChange += delta;
    }
  }
  overshoot.oceanAcid += OCEAN_FOLLOWS_CLIMATE * climateChange;

  // A shock, softened by the levers that fit it.
  if (shock) {
    for (const [n, v] of Object.entries(shock.social) as Array<[NeedId, number]>) shortfall[n] += v * hit;
    for (const [c, v] of Object.entries(shock.eco) as Array<[CeilingId, number]>) overshoot[c] += v * hit;
  }

  if (overflow > 0) for (const n of STRAINED_NEEDS) shortfall[n] = shortfall[n] * (1 + STRAIN * overflow) + 0.1 * STRAIN * overflow;

  for (const n of NEED_ORDER) shortfall[n] = round(clamp(shortfall[n], 0, 1));
  for (const c of CEILING_ORDER) overshoot[c] = round(overshoot[c]);

  const needsMet = MODELED_NEEDS.filter((n) => shortfall[n] <= SHORTFALL_TARGET).length;
  const ceilingsKept = CEILING_ORDER.filter((c) => overshoot[c] <= OVERSHOOT_TARGET).length;
  const budgetOk = overflow === 0;
  const inside = needsMet === MODELED_NEEDS.length && ceilingsKept === CEILING_ORDER.length && budgetOk;

  const used = LEVERS.filter((l) => level(levels, l) > 0).sort((a, b) => level(levels, b) - level(levels, a));
  const consequences: ConsequenceId[] = [];
  if (overflow > 0) consequences.push('overDebt');
  else if (budget < 0) consequences.push('debt');
  if (level(levels, 'taxes') === LEVEL_MAX) consequences.push('capitalFlight');
  if (farmland) consequences.push('farmland');

  return {
    shortfall,
    overshoot,
    budget: round(budget),
    room: sc.room,
    overflow: round(overflow),
    needsMet,
    needsTotal: MODELED_NEEDS.length,
    ceilingsKept,
    ceilingsTotal: CEILING_ORDER.length,
    budgetOk,
    inside,
    levers: used,
    consequences,
    hint: inside ? null : hintFor(shortfall, overshoot, budgetOk, levels),
  };
}

/**
 * What to try next. A deficit beyond the room to borrow comes first, because
 * it drags the social side down: raise taxes, or ease the dearest lever in use.
 * Otherwise: the gap furthest from its target (shortfall points count three
 * times) and the lever not yet at full strength that does most for it.
 */
function hintFor(shortfall: Record<NeedId, number>, overshoot: Record<CeilingId, number>, budgetOk: boolean, levels: Levels): Hint {
  const free = LEVERS.filter((l) => level(levels, l) < LEVEL_MAX);
  if (!budgetOk) {
    if (free.includes('taxes')) return { kind: 'budget', lever: 'taxes' };
    const dearest = LEVERS.filter((l) => l !== 'taxes' && level(levels, l) > 0).sort((a, b) => LEVER_DATA[a].budget - LEVER_DATA[b].budget)[0];
    return { kind: 'budget', lever: dearest ?? null };
  }
  let worst: { kind: 'need'; id: NeedId; gap: number } | { kind: 'ceiling'; id: CeilingId; gap: number } | null = null;
  for (const n of MODELED_NEEDS) {
    const gap = (shortfall[n] - SHORTFALL_TARGET) * 3;
    if (gap > 0 && (!worst || gap > worst.gap)) worst = { kind: 'need', id: n, gap };
  }
  for (const c of CEILING_ORDER) {
    const gap = overshoot[c] - OVERSHOOT_TARGET;
    if (gap > 0 && (!worst || gap > worst.gap)) worst = { kind: 'ceiling', id: c, gap };
  }
  if (!worst) return null;
  let best: LeverId | null = null;
  let power = 0;
  for (const l of free) {
    const p = worst.kind === 'need' ? (LEVER_DATA[l].social[worst.id] ?? 0) : -(LEVER_DATA[l].eco[worst.id] ?? 0);
    if (p > power) {
      power = p;
      best = l;
    }
  }
  return worst.kind === 'need' ? { kind: 'need', id: worst.id, lever: best } : { kind: 'ceiling', id: worst.id, lever: best };
}

/* ------------------------------------------------------------ sharing */

/** Compact URL state, e.g. ?s=rich&l=20311040&e=drought */
export function encodeState({ scenario, levels, event }: SandboxInput): string {
  const p = new URLSearchParams();
  p.set('s', scenario);
  p.set('l', LEVERS.map((l) => String(level(levels, l))).join(''));
  if (event !== 'none') p.set('e', event);
  return p.toString();
}

/** Reads the URL state; anything unknown or malformed falls back to the defaults. */
export function decodeState(search: string): SandboxInput {
  const p = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const s = p.get('s') ?? '';
  const scenario: ScenarioId = (SCENARIOS as readonly string[]).includes(s) ? (s as ScenarioId) : 'rich';
  const digits = p.get('l') ?? '';
  const levels = { ...DEFAULT_LEVELS };
  if (new RegExp(`^[0-${LEVEL_MAX}]{${LEVERS.length}}$`).test(digits)) LEVERS.forEach((l, i) => (levels[l] = Number(digits[i])));
  const e = p.get('e') ?? '';
  const event: EventId = (EVENTS as readonly string[]).includes(e) ? (e as EventId) : 'none';
  return { scenario, levels, event };
}
