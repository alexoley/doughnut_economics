import type { FactId, IndicatorId, Trend } from '../facts';
import type { CeilingId, NeedId } from '../types';
import type { FindId } from '../../data/finds';
import type { SourceId } from '../../data/sources';
import type { ConsequenceId, EventId, LeverId, ScenarioId } from '../../sim/sandbox';
import type { SectorId, ThingId } from '../../sim/things';

/**
 * Texts added in version 2 (the world, the new interactives, the new skeptic
 * section). Written in full for Ukrainian, English and Russian; the other
 * languages show the English text, marked with lang="en" and a note.
 * A missing key is a type error, so a language can't ship half-done.
 */

export interface StoryFact {
  fact: FactId;
  /** Words after the number, e.g. "of humanity fell short on basic needs (median, 2022)". */
  label: string;
  source: SourceId;
}

export interface StoryChapter {
  kicker: string;
  title: string;
  text: string[];
  facts?: StoryFact[];
}

export type SkepticTopic = 'growth' | 'fairness' | 'science' | 'practice' | 'politics';

/** One objection, in the order the card shows it. */
export interface ObjectionV2 {
  id: string;
  topic: SkepticTopic;
  /** A short question used to link to this card from other pages ("Isn't this a utopia?"). */
  ask: string;
  /** The objection in its strongest form, as a serious critic would put it. */
  objection: string;
  /** Who makes this argument, when it has a named author. */
  voice?: string;
  shortAnswer: string;
  answer: string[];
  /** Where the skeptic is right. Never empty. */
  skepticRight: string[];
  /** What honestly remains disputed. Never empty. */
  contested: string[];
  sources: SourceId[];
}

/** "Hold the balance" (/sandbox). Placeholders in braces are filled in by the page. */
export interface SandboxTexts {
  title: string;
  goal: string;
  /** Always visible: the game is a model, not a forecast. */
  label: string;
  intro: string[];
  noscript: string;
  scenarioLabel: string;
  scenarios: Record<ScenarioId, { name: string; text: string }>;
  leversTitle: string;
  leversHint: string;
  /** Names of settings 0–4. */
  settings: [string, string, string, string, string];
  levers: Record<LeverId, { name: string; does: string; losers: string }>;
  /** {name} */
  weaker: string;
  stronger: string;
  budgetLabel: string;
  losersLabel: string;
  eventLabel: string;
  events: Record<EventId, { name: string; text: string }>;
  status: {
    title: string;
    inside: string;
    outside: string;
    foundationShort: string;
    ceilingShort: string;
    foundationLabel: string;
    ceilingLabel: string;
    budgetLabel: string;
    /** {n} {total} */
    count: string;
    /** {value} */
    budget: string;
    /** {room} */
    room: string;
    /** {over} */
    overRoom: string;
    /** Read out after each change: {state} {n} {total} {c} {ctotal} {budget}. */
    live: string;
    /** {dim} {lever} */
    hintNeed: string;
    hintCeiling: string;
    /** {dim} */
    hintNoLever: string;
    /** {lever} */
    hintBudgetTaxes: string;
    hintBudgetEase: string;
    insideNote: string;
    notModeled: string;
  };
  price: {
    title: string;
    lead: string;
    none: string;
    consequences: Record<ConsequenceId, string>;
  };
  table: {
    summary: string;
    caption: string;
    dimension: string;
    start: string;
    now: string;
    status: string;
    foundation: string;
    ceiling: string;
    /** {v} */
    short: string;
    beyond: string;
    inside: string;
    met: string;
    notMet: string;
    kept: string;
    broken: string;
    notInGame: string;
  };
  actions: {
    reset: string;
    resetDone: string;
    share: string;
    shared: string;
    shareFailed: string;
    png: string;
    pngFile: string;
    pngSaved: string;
  };
  how: {
    title: string;
    intro: string;
    rulesTitle: string;
    rules: string[];
    limitsTitle: string;
    limits: string[];
    leversCaption: string;
    lever: string;
    social: string;
    eco: string;
    budget: string;
    scenariosCaption: string;
    scenario: string;
    startValues: string;
    params: { budget: string; room: string; costScale: string; taxScale: string; reach: string };
    eventsCaption: string;
    event: string;
    softenedBy: string;
    /** {effect} {cost} */
    tech: string;
  };
}

/** "What things are made of" (/how-to-count). */
export interface CountTexts {
  goal: string;
  /** Badge on the plain-words level. */
  simplified: string;
  /** Always shown: the numbers are teaching values. */
  teaching: string;
  noscript: string;
  thingLabel: string;
  things: Record<ThingId, { name: string; one: string }>;
  levelLabel: string;
  levels: { clear: string; hood: string };
  /** Sector names in the formula level. */
  sectors: Record<SectorId, string>;
  /** What each sector is for each thing, in plain words. */
  sectorFor: Record<ThingId, Record<SectorId, string>>;
  chain: {
    /** {thing} */
    title: string;
    emissions: string;
    steps: Record<ThingId, Record<SectorId | 'emissions', string>>;
    back: string;
    next: string;
    /** {n} {total} */
    stepOf: string;
    /** {value} */
    work: string;
    /** {value} */
    emitted: string;
    whyMore: string;
    /** {thing} {total} {emissions} */
    result: string;
  };
  clean: { label: string; options: [string, string, string]; note: string };
  hood: {
    intro: string[];
    symbols: string[];
    aCaption: string;
    /** Header over the buying sectors (columns) and selling sectors (rows). */
    buyer: string;
    seller: string;
    lCaption: string;
    lNote: string;
    demandTitle: string;
    demandNote: string;
    /** {name} */
    less: string;
    more: string;
    xCaption: string;
    sector: string;
    demand: string;
    output: string;
    intensity: string;
    emissions: string;
    total: string;
    mrioTitle: string;
    mrio: string[];
    /** Read out after a change of demand: {total} {emissions}. */
    live: string;
  };
  reset: string;
  /** Read out after a change: {thing} {total} {emissions}. */
  live: string;
}

/** The hole and ceiling explorers on /why-it-matters. */
export interface ExplorerTexts {
  hole: {
    goal: string;
    prompt: string;
    /** The pictures show conditions, not people. */
    conditionsNote: string;
    /** Under the grid of 100: {value} {label}. */
    gridCaption: string;
    met: string;
    missing: string;
    without: string;
    with: string;
    /** For an index that is not a share of people. */
    indexNote: string;
    otherTitle: string;
    /** {a} {b}: values in 2000 and 2022. */
    change: string;
    noData: string;
    laterStart: string;
    /** Read out on a change: {name} {value} {label}. */
    live: string;
  };
  ceiling: {
    goal: string;
    prompt: string;
    what: string;
    affects: string;
    helps: string;
    helpsBy: Record<CeilingId, string>;
    meterTitle: string;
    boundary: string;
    /** {v} */
    beyondBy: string;
    within: string;
    capNote: string;
    /** Read out on a change: {name} {state}. */
    live: string;
  };
  reset: string;
}

/** The trim tab game on /act. {deg} = degrees, {dist} = one of `dist`. */
export interface TrimTexts {
  goal: string;
  how: string;
  seaLabel: string;
  left: string;
  right: string;
  hintLeft: string;
  hintRight: string;
  stillNote: string;
  reset: string;
  tab: { straight: string; left: string; right: string };
  rudder: { straight: string; left: string; right: string };
  ship: { straight: string; left: string; right: string };
  harbour: { ahead: string; left: string; right: string };
  dist: { far: string; near: string; close: string };
  arrived: string;
  nextTitle: string;
  nextLead: string;
  allActions: string;
  legend: { tab: string; rudder: string; harbour: string };
  /** Still mode only: one second with the tab straight. */
  wait: string;
  waitHint: string;
}

/** Hidden finds: small facts in the pages, all listed on /about. */
export interface FindsTexts {
  spot: string;
  hide: string;
  /** {page} */
  note: string;
  title: string;
  lead: string;
  /** {page} */
  where: string;
  found: string;
  items: Record<FindId, string>;
}

/** "What I will pass on" (time-binding) on /act. */
export interface PassOnTexts {
  goal: string;
  label: string;
  /** {max} */
  hint: string;
  save: string;
  saved: string;
  /** Storage refused by the browser. */
  notKept: string;
  remove: string;
  removed: string;
  privacy: string;
  /** {n} {max} */
  count: string;
  yours: string;
  /** {state} */
  threadsLabel: string;
  stateEmpty: string;
  stateKept: string;
  past: string;
  future: string;
}

/** The globe of example places on /proof. */
export interface GlobeTexts {
  /** {n} */
  label: string;
  search: string;
  searchHint: string;
  /** {n} {total} */
  shown: string;
  none: string;
  facing: string;
}

/** "The world in 2000 and in 2022" on /proof. */
export interface YearsTexts {
  title: string;
  goal: string;
  lead: string;
  yearLabel: string;
  /** {better} {worse} {total} */
  socialSummary: string;
  ecoSummary: string;
  socialTitle: string;
  ecoTitle: string;
  /** {year} */
  marker: string;
  ecoNote: string;
  /** {cap} */
  capNote: string;
  noData: string;
  tableSummary: string;
  tableCaption: string;
  cols: { indicator: string; trend: string };
  trends: Record<Trend, string>;
  /** {year} */
  live: string;
}

/** "Build the Doughnut" on /what-is-doughnut. */
export interface BuildTexts {
  title: string;
  goal: string;
  /** {name} */
  addNext: string;
  addAll: string;
  reset: string;
  pick: string;
  /** {n} {total} */
  progress: string;
  foundationTitle: string;
  ceilingTitle: string;
  none: string;
  diagramLabel: string;
  /** {n} {total} {needs} {ceilings} */
  live: string;
  done: string;
  seeChart: string;
  textVersion: string;
  hole: string;
  space: string;
}

export interface Extra {
  /** Dimension names, in the same language as the rest of `extra`. */
  names: { needs: Record<NeedId, string>; ceilings: Record<CeilingId, string> };
  home: {
    storyTitle: string;
    /** After the hero (chapter 0 is the hero itself): hole, shell, dough, above. */
    chapters: [StoryChapter, StoryChapter, StoryChapter, StoryChapter];
    legendTitle: string;
    legend: { dark: string; eroded: string; cracks: string; glass: string };
    worldHint: string;
    ctaSandbox: string;
  };
  world: {
    /** Announced when a dimension is chosen; {name}. */
    chosen: string;
    clear: string;
    /** "{value}% {label}" lines come from `indicators`. */
    dataYear: string;
    within: string;
    beyond: string;
    noData: string;
    sourceNote: string;
  };
  skeptic: {
    lead: string;
    intro: string[];
    topicLabel: string;
    topics: Record<SkepticTopic | 'all', string>;
    /** "{n} of {total} objections shown". */
    shown: string;
    labels: {
      objection: string;
      voice: string;
      shortAnswer: string;
      fullAnswer: string;
      skepticRight: string;
      contested: string;
      copyLink: string;
      linkCopied: string;
      counter: string;
      index: string;
      askLabel: string;
    };
    poll: {
      question: string;
      yes: string;
      partly: string;
      no: string;
      saved: string;
      clear: string;
    };
    items: ObjectionV2[];
    form: {
      title: string;
      lead: string;
      label: string;
      placeholder: string;
      demoNote: string;
      copy: string;
      copied: string;
      copyFailed: string;
      download: string;
      fileName: string;
      empty: string;
    };
  };
  sandbox: SandboxTexts;
  count: CountTexts;
  explore: ExplorerTexts;
  trim: TrimTexts;
  build: BuildTexts;
  years: YearsTexts;
  globe: GlobeTexts;
  passOn: PassOnTexts;
  finds: FindsTexts;
  /** Short labels for the 35 indicators of Fanning & Raworth (2025), read after a percentage. */
  indicators: Record<IndicatorId, string>;
}
