import type { Extra } from './extra/types';
import type { SourceId } from '../data/sources';

/**
 * The full content contract. Every language file must satisfy `Content`,
 * so TypeScript refuses to build if a translation is missing a key.
 */

/**
 * Ukrainian, plus the ten most spoken languages in the world by total speakers
 * (Ethnologue 2025): English, Mandarin Chinese, Hindi, Spanish, Standard Arabic,
 * French, Bengali, Portuguese, Russian, Indonesian.
 */
export type Lang = 'uk' | 'en' | 'zh' | 'hi' | 'es' | 'ar' | 'fr' | 'bn' | 'pt' | 'ru' | 'id';
export const LANGS: Lang[] = ['uk', 'en', 'zh', 'hi', 'es', 'ar', 'fr', 'bn', 'pt', 'ru', 'id'];

/**
 * The 12 dimensions of the social foundation in the 2025 Doughnut
 * (Fanning & Raworth, Nature 646, Table 1). The 2017 list had "gender equality",
 * "social equity" and "networks"; 2025 has "equality", "social cohesion" and "connectivity".
 */
export type NeedId =
  | 'food'
  | 'health'
  | 'education'
  | 'incomeWork'
  | 'water'
  | 'energy'
  | 'connectivity'
  | 'housing'
  | 'equality'
  | 'socialCohesion'
  | 'politicalVoice'
  | 'peaceJustice';

/** The nine planetary boundaries that form the ecological ceiling. */
export type CeilingId =
  | 'climate'
  | 'oceanAcid'
  | 'chemical'
  | 'nitrogenPhosphorus'
  | 'freshwater'
  | 'land'
  | 'biodiversity'
  | 'airPollution'
  | 'ozone';

export type AudienceId = 'poor' | 'middle' | 'rich' | 'child' | 'teen' | 'adult' | 'senior';

export type RouteKey = 'home' | 'what' | 'why' | 'forYou' | 'sandbox' | 'count' | 'proof' | 'skeptic' | 'act' | 'about';

/** Graphics levels the visitor can choose; "auto" picks one and lowers it if frames drop. */
export type GraphicsChoice = 'auto' | 'light' | 'standard' | 'max';

export type CityId =
  | 'amsterdam'
  | 'copenhagen'
  | 'brussels'
  | 'grenoble'
  | 'barcelona'
  | 'glasgow'
  | 'lviv'
  | 'nanaimo'
  | 'portland'
  | 'philadelphia'
  | 'cornwall'
  | 'valence'
  | 'badNauheim'
  | 'tomelilla'
  | 'mexicoCity'
  | 'ipoh'
  | 'thimphu'
  | 'maniyur'
  | 'yerevan';

export type CityRole = 'pioneer' | 'diagnostic' | 'compass' | 'visioning' | 'impact';

/** How sure we are about a figure. Rendered as a small badge next to it. */
export type Certainty = 'official' | 'estimate' | 'example' | 'illustrative';

export interface TitledText {
  title: string;
  text: string;
}

export interface Objection {
  id: string;
  /** The objection in its strongest form, as a real critic would put it. */
  objection: string;
  shortAnswer: string;
  answer: string[];
  /** What honestly remains disputed. Never empty. */
  contested: string[];
  sources: SourceId[];
}

export interface TimelineEvent {
  date: string;
  title: string;
  text: string;
  source: SourceId;
}

export interface Content {
  meta: {
    langName: string;
    htmlLang: string;
    speechLang: string;
    siteName: string;
    /** Writing direction; Arabic is right-to-left. */
    dir: 'ltr' | 'rtl';
    /** Opening and closing quotation marks used around quoted objections. */
    quotes: [string, string];
  };
  nav: Record<RouteKey, string> & {
    label: string;
    menu: string;
    closeMenu: string;
    skip: string;
  };
  pageTitles: Record<RouteKey, string>;
  pageDescriptions: Record<RouteKey, string>;
  ui: {
    settings: string;
    theme: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    simplified: string;
    simplifiedHint: string;
    language: string;
    readAloud: string;
    stopReading: string;
    showSources: string;
    hideSources: string;
    sourcesTitle: string;
    badges: Record<Certainty, string>;
    inShort: string;
    loading: string;
    notFoundTitle: string;
    notFoundText: string;
    backHome: string;
    newTab: string;
    nextPage: string;
    listView: string;
    chartView: string;
    footnote: string;
  };
  /** Version 2 texts: full in uk, en, ru; the other languages show English (see extraLang). */
  extra: Extra;
  /** Language the `extra` texts are written in. */
  extraLang: Lang;
  /** Short interface strings for site-wide controls (pause, graphics, sound…). Translated into every language. */
  chrome: {
    pause: string;
    play: string;
    graphics: string;
    graphicsOptions: Record<GraphicsChoice, string>;
    graphicsHint: string;
    /** "{level}" is replaced with the level actually shown. */
    graphicsActive: string;
    graphicsFallback: string;
    motion: string;
    motionOptions: { system: string; reduce: string };
    textSize: string;
    textSizeOptions: { m: string; l: string; xl: string };
    sound: string;
    soundHint: string;
    volume: string;
    /** Shown above sections that fall back to English in languages without a full translation. */
    translationNote: string;
    /** Read aloud: while reading, and when the device has no voice for the page language. */
    pauseReading: string;
    resumeReading: string;
    noVoice: string;
  };
  doughnut: {
    title: string;
    desc: string;
    instructions: string;
    foundation: string;
    ceiling: string;
    safeSpace: string;
    shortfall: string;
    overshoot: string;
    showWorldState: string;
    worldStateNote: string;
    statusBreached: string;
    statusWithin: string;
    statusShortfall: string;
    selectPrompt: string;
    whenMissing: string;
    whenPresent: string;
    whenBreached: string;
    ringFoundation: string;
    ringCeiling: string;
    needs: Record<NeedId, { name: string; short: string; lack: string; have: string }>;
    ceilings: Record<CeilingId, { name: string; short: string; breach: string; kid: string }>;
  };
  home: {
    heroLineA: string;
    heroLineB: string;
    heroSub: string;
    cta60: string;
    ctaExplore: string;
    heroImageLabel: string;
    sixty: {
      title: string;
      stepOf: string;
      steps: TitledText[];
      finish: string;
      close: string;
      skip: string;
      pause: string;
      play: string;
      prev: string;
      next: string;
    };
    introTitle: string;
    intro: string[];
    pathsTitle: string;
    paths: Record<Exclude<RouteKey, 'home'>, string>;
    summary: string[];
  };
  what: {
    title: string;
    lead: string;
    summary: string[];
    chartTitle: string;
    chartText: string;
    ringsTitle: string;
    rings: { foundation: TitledText; space: TitledText; ceiling: TitledText };
    countNote: string;
    ideasTitle: string;
    ideasLead: string;
    ideas: Array<TitledText & { id: 'sufficiency' | 'leontief' | 'fuller' | 'korzybski'; who: string; inDoughnut: string }>;
  };
  why: {
    title: string;
    lead: string;
    summary: string[];
    holeTitle: string;
    holeLead: string;
    holeStat: string;
    ceilingTitle: string;
    ceilingLead: string;
    game: {
      title: string;
      intro: string;
      sliderLabel: string;
      less: string;
      more: string;
      zoneHole: string;
      zoneSafe: string;
      zoneOver: string;
      msgHole: string;
      msgSafe: string;
      msgOver: string;
      sceneLabel: string;
    };
    dataTitle: string;
    dataLead: string;
    stats: {
      boundaries: string;
      boundariesNote: string;
      shortfall: string;
      overshoot: string;
      gdp: string;
    };
    inequalityTitle: string;
    inequalityLead: string;
    inequalityRows: { richLabel: string; poorLabel: string };
    inequalitySeries: { people: string; overshoot: string; deprivation: string };
    inequalityNote: string;
  };
  forYou: {
    title: string;
    lead: string;
    summary: string[];
    tabsLabel: string;
    personaLabel: string;
    hardLabel: string;
    benefitsLabel: string;
    audiences: Record<
      AudienceId,
      {
        tab: string;
        title: string;
        intro: string;
        benefits: TitledText[];
        persona: { name: string; story: string };
        hard: string;
      }
    >;
  };
  proof: {
    title: string;
    lead: string;
    summary: string[];
    countersTitle: string;
    counters: { overview: string; talks: string; beyond: string; tfff: string };
    countNote: string;
    mapTitle: string;
    mapLead: string;
    mapListLabel: string;
    mapPrompt: string;
    roles: Record<CityRole, string>;
    cityNames: Record<CityId, string>;
    cityNotes: Record<CityId, string>;
    timelineTitle: string;
    timeline: TimelineEvent[];
    beyondTitle: string;
    beyondText: string[];
    beyondPrinciples: string;
    beyondDims: TitledText[];
    beyondCaveat: string;
    tfffTitle: string;
    tfffText: string[];
    tfffSteps: TitledText[];
    tfffNumbers: { target: string; pledged: string; communities: string };
    tfffCaveatsTitle: string;
    tfffCaveats: string[];
  };
  skeptic: {
    title: string;
    summary: string[];
  };
  act: {
    title: string;
    lead: string;
    summary: string[];
    trimTitle: string;
    trimText: string[];
    actionsTitle: string;
    actionsLead: string;
    actions: Record<AudienceId, string[]>;
    timeTitle: string;
    timeText: string[];
    generations: TitledText[];
    deeper: { deal: string; beyond: string; book: string; leeds: string };
  };
  about: {
    title: string;
    lead: string;
    methodTitle: string;
    method: string[];
    badgesTitle: string;
    badges: Record<Certainty, string>;
    correctionsTitle: string;
    corrections: string[];
    sourcesTitle: string;
    licenseTitle: string;
    license: string[];
    privacyTitle: string;
    privacy: string[];
    weakTitle: string;
    weak: string[];
  };
  footer: {
    deeperTitle: string;
    deeperText: string;
    emailTitle: string;
    emailLabel: string;
    emailSubmit: string;
    emailNote: string;
    emailThanks: string;
    emailInvalid: string;
    license: string;
    noTracking: string;
    /** Share block: a QR code to this site's home page in the same language. */
    qrTitle: string;
    qrText: string;
    /** Alt text of the code; {url} is the address it opens. */
    qrAlt: string;
    qrAddress: string;
    qrDownload: string;
    /** Credit line; {name} becomes a link to the author's site. */
    madeBy: string;
    author: string;
  };
}
