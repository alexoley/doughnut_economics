import type { SourceId } from '../data/sources';
import type { CeilingId, Certainty, NeedId } from './types';

/**
 * Every number the site states, in one place.
 *
 * Rules:
 *  - `statement` is the English wording as close to the source as possible;
 *    the page texts in each language retell it, but must not change the number.
 *  - `checked` is the date the value was last compared with the source.
 *  - Anything not in this file is either a labelled example, a labelled
 *    estimate, or a number inside a game/teaching model (marked as such on screen).
 * To update a fact: change it here, re-run `npm test` (facts.test checks every
 * fact has a source with a URL) and search the content files for the old number.
 */
export interface Fact {
  value: number;
  /** How the number is written on the site when it is a bound or a range, e.g. ">40". */
  display?: string;
  unit: '%' | 'count' | 'USD bn' | 'USD per ha per year' | 'year' | 'people bn';
  statement: string;
  source: SourceId;
  /** Where in the source: section, table, page. */
  where?: string;
  checked: string;
  certainty: Certainty;
}

const CHECKED = '2026-12-22';

export const FACTS = {
  socialDimensions: {
    value: 12,
    unit: 'count',
    statement: 'The social foundation has 12 dimensions.',
    source: 'fanningRaworth2025',
    where: 'Table 1',
    checked: CHECKED,
    certainty: 'official',
  },
  ecologicalDimensions: {
    value: 9,
    unit: 'count',
    statement: 'The ecological ceiling has 9 dimensions (the planetary boundaries).',
    source: 'fanningRaworth2025',
    where: 'Table 2',
    checked: CHECKED,
    certainty: 'official',
  },
  indicators: {
    value: 35,
    unit: 'count',
    statement: 'A revised set of 35 indicators (22 social, 13 ecological) monitors trends over 2000–2022.',
    source: 'fanningRaworth2025',
    where: 'Abstract; Methods',
    checked: CHECKED,
    certainty: 'official',
  },
  medianShortfall2000: {
    value: 47,
    unit: '%',
    statement: 'Median share of humanity experiencing social shortfall in 2000.',
    source: 'fanningRaworth2025',
    where: 'Results, “Historical trends”',
    checked: CHECKED,
    certainty: 'official',
  },
  medianShortfall2022: {
    value: 35,
    unit: '%',
    statement: 'Median share of humanity experiencing social shortfall in 2022 — around 3 billion people.',
    source: 'fanningRaworth2025',
    where: 'Results',
    checked: CHECKED,
    certainty: 'official',
  },
  peopleInShortfall2022: {
    value: 3,
    display: '≈3',
    unit: 'people bn',
    statement: 'The median level of social shortfall (35% of the global population) is equivalent to around 3 billion people.',
    source: 'fanningRaworth2025',
    where: 'Results',
    checked: CHECKED,
    certainty: 'estimate',
  },
  medianOvershoot2000: {
    value: 75,
    unit: '%',
    statement: 'Median level of overshoot beyond the ecological ceiling in 2000.',
    source: 'fanningRaworth2025',
    where: 'Results, “Historical trends”',
    checked: CHECKED,
    certainty: 'official',
  },
  medianOvershoot2022: {
    value: 96,
    unit: '%',
    statement: 'Median level of overshoot beyond the ecological ceiling in 2022.',
    source: 'fanningRaworth2025',
    where: 'Results',
    checked: CHECKED,
    certainty: 'official',
  },
  gdpMoreThanDoubled: {
    value: 2,
    display: '>2×',
    unit: 'count',
    statement: 'Global GDP more than doubled between 2000 and 2022.',
    source: 'fanningRaworth2025',
    where: 'Abstract',
    checked: CHECKED,
    certainty: 'official',
  },
  boundariesAtLeast: {
    value: 6,
    display: '≥6',
    unit: 'count',
    statement: 'Humanity is overshooting at least six of the nine planetary boundaries (data to 2022).',
    source: 'fanningRaworth2025',
    where: 'Results, “Current global status”',
    checked: CHECKED,
    certainty: 'official',
  },
  boundariesPhc2025: {
    value: 7,
    unit: 'count',
    statement: 'Seven of nine planetary boundaries are breached; ocean acidification was added in 2025.',
    source: 'phc2025',
    checked: CHECKED,
    certainty: 'official',
  },
  richestCountriesPopulation: {
    value: 15,
    unit: '%',
    statement: 'The richest 20% of nations have 15% of the global population…',
    source: 'fanningRaworth2025',
    where: 'Abstract',
    checked: CHECKED,
    certainty: 'official',
  },
  richestCountriesOvershoot: {
    value: 40,
    display: '>40',
    unit: '%',
    statement: '…and contribute more than 40% of annual ecological overshoot.',
    source: 'fanningRaworth2025',
    where: 'Abstract',
    checked: CHECKED,
    certainty: 'official',
  },
  poorestCountriesPopulation: {
    value: 42,
    unit: '%',
    statement: 'The poorest 40% of countries have 42% of the global population…',
    source: 'fanningRaworth2025',
    where: 'Abstract',
    checked: CHECKED,
    certainty: 'official',
  },
  poorestCountriesShortfall: {
    value: 60,
    display: '>60',
    unit: '%',
    statement: '…and experience more than 60% of the social shortfall.',
    source: 'fanningRaworth2025',
    where: 'Abstract',
    checked: CHECKED,
    certainty: 'official',
  },
  localGovernments: {
    value: 50,
    display: '>50',
    unit: 'count',
    statement: 'More than 50 local and regional governments have worked or are working with Doughnut Economics.',
    source: 'dealOverview2025',
    checked: CHECKED,
    certainty: 'official',
  },
  localGovernmentsInDialogue: {
    value: 100,
    display: '>100',
    unit: 'count',
    statement: 'DEAL met with more than 100 local and regional governments over four years.',
    source: 'besharaDeal2025',
    checked: CHECKED,
    certainty: 'official',
  },
  amsterdamYear: {
    value: 2020,
    unit: 'year',
    statement: 'On 8 April 2020 Amsterdam formally adopted the Doughnut for its post-COVID recovery strategy.',
    source: 'amsterdam',
    checked: CHECKED,
    certainty: 'official',
  },
  copenhagenAreas: {
    value: 37,
    unit: 'count',
    statement: 'Copenhagen’s 2025 Doughnut report identified 37 areas needing solutions, 18 of them linked to planetary boundaries.',
    source: 'copenhagen2025',
    checked: CHECKED,
    certainty: 'official',
  },
  glasgowDefinitions: {
    value: 44,
    unit: 'count',
    statement: 'Glasgow’s formally adopted Thriving Glasgow Portrait contains 44 definitions of thriving.',
    source: 'glasgow',
    checked: CHECKED,
    certainty: 'official',
  },
  beyondGdpIndicators: {
    value: 31,
    unit: 'count',
    statement: 'The Beyond GDP dashboard has 31 indicators, roughly half drawn from the SDG indicator framework.',
    source: 'hlegUpdate2026',
    checked: CHECKED,
    certainty: 'official',
  },
  beyondGdpComponents: {
    value: 4,
    unit: 'count',
    statement: '4 components: foundational principles (5); current well-being (14); equity and inclusion (6); sustainability and resilience (6). Indicators are sorted into tiers.',
    source: 'hlegUpdate2026',
    checked: CHECKED,
    certainty: 'official',
  },
  tfffPerHectare: {
    value: 4,
    unit: 'USD per ha per year',
    statement: 'Proposed payment of about US$4 per hectare of standing tropical forest per year, with deductions for every hectare deforested or degraded.',
    source: 'tfffWiki',
    checked: CHECKED,
    certainty: 'official',
  },
  tfffCommunities: {
    value: 20,
    unit: '%',
    statement: 'At least 20% of payments are earmarked for Indigenous peoples and local communities.',
    source: 'tfffLaunch',
    checked: CHECKED,
    certainty: 'official',
  },
  tfffLaunchPledges: {
    value: 5.5,
    unit: 'USD bn',
    statement: 'Over US$5.5 billion announced at the launch on 6 November 2025 (COP30, Belém).',
    source: 'tfffLaunch',
    checked: CHECKED,
    certainty: 'official',
  },
  tfffPledgesOct2026: {
    value: 7.8,
    unit: 'USD bn',
    statement: 'Total pledged contributions reached $7.8 billion after the Dutch pledge (26 October 2026).',
    source: 'tfffDutch2026',
    checked: CHECKED,
    certainty: 'official',
  },
  tfffPledgesNov2026: {
    value: 8.2,
    display: '≈8.2',
    unit: 'USD bn',
    statement: 'Over US$8.2 billion pledged as of November 2026 (news tallies; not an official TFFF figure).',
    source: 'tfffWiki',
    checked: CHECKED,
    certainty: 'estimate',
  },
  tfffInterimGoal: {
    value: 10,
    unit: 'USD bn',
    statement: 'Norway’s US$3 billion is conditional on the facility reaching US$10 billion by the end of 2026.',
    source: 'tfffWiki',
    checked: CHECKED,
    certainty: 'official',
  },
  tfffSponsorTarget: {
    value: 25,
    unit: 'USD bn',
    statement: 'Target of US$25 billion in sponsor capital from governments and foundations, meant to leverage US$100 billion of private investment.',
    source: 'tfffWatch',
    checked: CHECKED,
    certainty: 'official',
  },
  tfffTotalTarget: {
    value: 125,
    unit: 'USD bn',
    statement: 'Long-term size of the investment fund: US$125 billion.',
    source: 'tfffWiki',
    checked: CHECKED,
    certainty: 'official',
  },
  noCountryInside: {
    value: 150,
    display: '≈150',
    unit: 'count',
    statement: 'No country among about 150 meets basic needs for its residents at a globally sustainable level of resource use.',
    source: 'oneill2018',
    checked: CHECKED,
    certainty: 'official',
  },
  montrealYear: {
    value: 1987,
    unit: 'year',
    statement: 'The Montreal Protocol (1987) phased out ozone-depleting substances; the ozone indicator is within its boundary.',
    source: 'montreal1987',
    checked: CHECKED,
    certainty: 'official',
  },
} satisfies Record<string, Fact>;

export type FactId = keyof typeof FACTS;

/** Shown as "{display ?? value}{unit}" on the site. */
export function factText(id: FactId): string {
  const f: Fact = FACTS[id];
  return f.display ?? String(f.value);
}

/* ------------------------------------------------------------------ */
/* Indicator data: Fanning & Raworth (2025), Nature 646, Tables 1 & 2.  */
/* Social values: % of global population in shortfall.                 */
/* Ecological values: % overshoot beyond the boundary (negative =      */
/* still inside the boundary). 2000 = 2000–2001 average,               */
/* 2022 = 2021–2022 average (ozone: five-year averages).               */
/* ------------------------------------------------------------------ */

export type Trend = 'improving' | 'worsening' | 'noChange' | 'unknown';

export type IndicatorId =
  | 'undernourished'
  | 'foodInsecurity'
  | 'under5'
  | 'healthCoverage'
  | 'illiteracy'
  | 'secondary'
  | 'poverty'
  | 'neet'
  | 'drinkingWater'
  | 'sanitation'
  | 'electricity'
  | 'cleanCooking'
  | 'publicTransport'
  | 'internet'
  | 'slums'
  | 'genderGap'
  | 'racialInequality'
  | 'socialSupport'
  | 'palma'
  | 'autocracy'
  | 'corruption'
  | 'homicide'
  | 'co2'
  | 'forcing'
  | 'aragonite'
  | 'hazardousChemicals'
  | 'phosphorus'
  | 'nitrogen'
  | 'aerosols'
  | 'blueWater'
  | 'greenWater'
  | 'forestCover'
  | 'extinctions'
  | 'hanpp'
  | 'ozone';

export interface Indicator {
  id: IndicatorId;
  dim: NeedId | CeilingId;
  kind: 'social' | 'ecological';
  /** null = no data for that period. */
  y2000: number | null;
  y2022: number | null;
  /** The first value comes from a later start year (shown in parentheses in the paper). */
  laterStart?: 2005 | 2015;
  trend: Trend;
}

export const INDICATORS: Indicator[] = [
  { id: 'undernourished', dim: 'food', kind: 'social', y2000: 13, y2022: 10, trend: 'improving' },
  { id: 'foodInsecurity', dim: 'food', kind: 'social', y2000: 23, y2022: 29, laterStart: 2015, trend: 'worsening' },
  { id: 'under5', dim: 'health', kind: 'social', y2000: 75, y2022: 42, trend: 'improving' },
  { id: 'healthCoverage', dim: 'health', kind: 'social', y2000: 79, y2022: 28, trend: 'improving' },
  { id: 'illiteracy', dim: 'education', kind: 'social', y2000: 23, y2022: 16, trend: 'improving' },
  { id: 'secondary', dim: 'education', kind: 'social', y2000: 61, y2022: 37, trend: 'improving' },
  { id: 'poverty', dim: 'incomeWork', kind: 'social', y2000: 85, y2022: 73, trend: 'improving' },
  { id: 'neet', dim: 'incomeWork', kind: 'social', y2000: 25, y2022: 21, laterStart: 2005, trend: 'improving' },
  { id: 'drinkingWater', dim: 'water', kind: 'social', y2000: 39, y2022: 37, trend: 'improving' },
  { id: 'sanitation', dim: 'water', kind: 'social', y2000: 66, y2022: 42, trend: 'improving' },
  { id: 'electricity', dim: 'energy', kind: 'social', y2000: 21, y2022: 8, trend: 'improving' },
  { id: 'cleanCooking', dim: 'energy', kind: 'social', y2000: 50, y2022: 27, trend: 'improving' },
  { id: 'publicTransport', dim: 'connectivity', kind: 'social', y2000: null, y2022: 53, trend: 'unknown' },
  { id: 'internet', dim: 'connectivity', kind: 'social', y2000: 93, y2022: 37, trend: 'improving' },
  { id: 'slums', dim: 'housing', kind: 'social', y2000: 40, y2022: 32, trend: 'improving' },
  { id: 'genderGap', dim: 'equality', kind: 'social', y2000: 46, y2022: 35, trend: 'improving' },
  { id: 'racialInequality', dim: 'equality', kind: 'social', y2000: null, y2022: null, trend: 'unknown' },
  { id: 'socialSupport', dim: 'socialCohesion', kind: 'social', y2000: 21, y2022: 24, laterStart: 2005, trend: 'noChange' },
  { id: 'palma', dim: 'socialCohesion', kind: 'social', y2000: 72, y2022: 65, trend: 'improving' },
  { id: 'autocracy', dim: 'politicalVoice', kind: 'social', y2000: 46, y2022: 71, trend: 'worsening' },
  { id: 'corruption', dim: 'peaceJustice', kind: 'social', y2000: 80, y2022: 75, laterStart: 2005, trend: 'improving' },
  { id: 'homicide', dim: 'peaceJustice', kind: 'social', y2000: 29, y2022: 20, trend: 'improving' },

  { id: 'co2', dim: 'climate', kind: 'ecological', y2000: 28, y2022: 94, trend: 'worsening' },
  { id: 'forcing', dim: 'climate', kind: 'ecological', y2000: 78, y2022: 183, trend: 'worsening' },
  { id: 'aragonite', dim: 'oceanAcid', kind: 'ecological', y2000: -34, y2022: -6, trend: 'worsening' },
  { id: 'hazardousChemicals', dim: 'chemical', kind: 'ecological', y2000: 1455, y2022: 3174, trend: 'worsening' },
  { id: 'phosphorus', dim: 'nitrogenPhosphorus', kind: 'ecological', y2000: 123, y2022: 273, trend: 'worsening' },
  { id: 'nitrogen', dim: 'nitrogenPhosphorus', kind: 'ecological', y2000: 116, y2022: 212, trend: 'worsening' },
  { id: 'aerosols', dim: 'airPollution', kind: 'ecological', y2000: -29, y2022: -29, trend: 'unknown' },
  { id: 'blueWater', dim: 'freshwater', kind: 'ecological', y2000: 78, y2022: 78, trend: 'unknown' },
  { id: 'greenWater', dim: 'freshwater', kind: 'ecological', y2000: 43, y2022: 74, trend: 'worsening' },
  { id: 'forestCover', dim: 'land', kind: 'ecological', y2000: 55, y2022: 61, trend: 'worsening' },
  { id: 'extinctions', dim: 'biodiversity', kind: 'ecological', y2000: 900, y2022: 900, trend: 'unknown' },
  { id: 'hanpp', dim: 'biodiversity', kind: 'ecological', y2000: 162, y2022: 204, trend: 'worsening' },
  { id: 'ozone', dim: 'ozone', kind: 'ecological', y2000: -50, y2022: -53, trend: 'noChange' },
];

export const INDICATOR_SOURCE: SourceId = 'fanningRaworth2025';

export type DataYear = 2000 | 2022;

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/**
 * Share of people in shortfall for one social dimension (0–1): the mean of its
 * indicators that have data for that year. Used to drive the world's state.
 */
export function dimensionShortfall(dim: NeedId, year: DataYear): number {
  const vals = INDICATORS.filter((i) => i.dim === dim)
    .map((i) => (year === 2000 ? i.y2000 : i.y2022))
    .filter((v): v is number => v !== null);
  return mean(vals) / 100;
}

/**
 * Overshoot of one planetary boundary, as a fraction (0.96 = 96% beyond the boundary;
 * negative = still inside). Mean of the dimension's indicators.
 */
export function boundaryOvershoot(dim: CeilingId, year: DataYear): number {
  const vals = INDICATORS.filter((i) => i.dim === dim)
    .map((i) => (year === 2000 ? i.y2000 : i.y2022))
    .filter((v): v is number => v !== null);
  return mean(vals) / 100;
}

/**
 * Visual intensity of overshoot for the world (0–1). Linear up to 200% beyond the
 * boundary, then capped: chemical pollution (3,174%) would otherwise drown out the rest.
 * The cap is stated on screen next to every chart that uses it.
 */
export const OVERSHOOT_VISUAL_CAP = 2;
export function overshootIntensity(overshoot: number): number {
  return Math.max(0, Math.min(1, overshoot / OVERSHOOT_VISUAL_CAP));
}
