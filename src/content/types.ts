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

/** Kate Raworth's 12 dimensions of the social foundation (2017 / 2025). */
export type NeedId =
  | 'food'
  | 'health'
  | 'education'
  | 'incomeWork'
  | 'peaceJustice'
  | 'politicalVoice'
  | 'socialEquity'
  | 'genderEquality'
  | 'housing'
  | 'networks'
  | 'energy'
  | 'water';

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

export type RouteKey = 'home' | 'what' | 'why' | 'forYou' | 'proof' | 'skeptic' | 'act' | 'about';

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
    io: {
      title: string;
      lead: string;
      levelsLabel: string;
      levelSimple: string;
      levelPolicy: string;
      chainTitle: string;
      chain: TitledText[];
      chainExample: string;
      model: {
        intro: string;
        sectors: [string, string, string];
        demandTitle: string;
        demandLabels: [string, string, string];
        cleanShare: string;
        matrixTitle: string;
        matrixCaption: string;
        outputTitle: string;
        intermediate: string;
        emissionsTitle: string;
        emissionsUnit: string;
        resultSentence: string;
        howToRead: string;
        realWorld: string;
      };
    };
  };
  why: {
    title: string;
    lead: string;
    summary: string[];
    holeTitle: string;
    holeLead: string;
    holePrompt: string;
    lackLabel: string;
    haveLabel: string;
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
    kidsTitle: string;
    kidsLead: string;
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
    mapLabel: string;
    mapWorld: string;
    mapEurope: string;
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
    lead: string;
    summary: string[];
    intro: string[];
    labels: {
      objection: string;
      shortAnswer: string;
      fullAnswer: string;
      contested: string;
      expand: string;
      collapse: string;
      counter: string;
      index: string;
    };
    items: Objection[];
    form: {
      title: string;
      lead: string;
      label: string;
      placeholder: string;
      submit: string;
      privacy: string;
      thanks: string;
      empty: string;
      saved: string;
    };
  };
  act: {
    title: string;
    lead: string;
    summary: string[];
    trimTitle: string;
    trimText: string[];
    trimDemo: { button: string; reset: string; caption: string; steps: [string, string, string]; label: string };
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
  };
}
