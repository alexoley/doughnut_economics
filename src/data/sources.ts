/**
 * Single registry of every source the site cites.
 * Titles stay in the original language of the publication; that is how
 * readers will find them. Every URL here was checked while writing the site
 * (December 2026). Entries without a URL are books cited by title only.
 */
export interface Source {
  title: string;
  publisher: string;
  /** Omitted when the page carries no clear publication date. */
  year?: string;
  /** Short credit for compact places such as stat tiles. */
  short?: string;
  url?: string;
}

const RAW_SOURCES = {
  raworthBook: {
    title: 'Doughnut Economics: Seven Ways to Think Like a 21st-Century Economist',
    publisher: 'Kate Raworth — Random House / Chelsea Green',
    year: '2017',
    url: 'https://www.kateraworth.com/doughnut/',
  },
  raworthOxfam: {
    title: 'The big ideas: Doughnut Economics (origin in a 2012 Oxfam report)',
    publisher: 'University of Glasgow',
    url: 'https://www.gla.ac.uk/research/az/sustainablesolutions/spotlight/headline_979762_en.html',
  },
  dealDoughnut: {
    title: 'What is the Doughnut?',
    publisher: 'Doughnut Economics Action Lab (DEAL)',
    year: '2025',
    url: 'https://doughnuteconomics.org/doughnut/',
  },
  fanningRaworth2025: {
    short: 'Nature, 2025',
    title: 'Doughnut of social and planetary boundaries monitors a world out of balance (Nature 646, 47–56)',
    publisher: 'A. L. Fanning, K. Raworth — Nature',
    year: '2025',
    url: 'https://www.nature.com/articles/s41586-025-09385-1',
  },
  eciOxford2025: {
    title: 'Global economy doubles in two decades, but progress to end poverty slow while planetary damage grows',
    publisher: 'Environmental Change Institute, University of Oxford',
    year: '2025',
    url: 'https://www.eci.ox.ac.uk/news/global-economy-doubles-two-decades-progress-end-poverty-slow-while-planetary-damage',
  },
  phc2025: {
    short: 'Planetary Health Check, 2025',
    title: 'Seven of nine planetary boundaries now breached (Planetary Health Check 2025)',
    publisher: 'Stockholm Resilience Centre / Potsdam Institute for Climate Impact Research',
    year: '2025',
    url: 'https://www.stockholmresilience.org/news--events/general-news/2025-09-24-seven-of-nine-planetary-boundaries-now-breached',
  },
  oneill2018: {
    title: 'A good life for all within planetary boundaries (Nature Sustainability 1, 88–95)',
    publisher: 'D. W. O’Neill, A. L. Fanning, W. F. Lamb, J. K. Steinberger',
    year: '2018',
    url: 'https://www.nature.com/articles/s41893-018-0021-4',
  },
  goodLifeLeeds: {
    title: 'A Good Life For All Within Planetary Boundaries — country explorer',
    publisher: 'University of Leeds',
    url: 'https://goodlife.leeds.ac.uk/',
  },
  hlegReport: {
    title: 'Counting What Counts: A Compass of Progress for People and Planet',
    publisher: 'UN Secretary-General’s High-Level Expert Group on Beyond GDP',
    year: '2026',
    url: 'https://unctad.org/publication/counting-what-counts-compass-progress-people-and-planet',
  },
  hlegUnctadNews: {
    short: 'UNCTAD, 2026',
    title: 'Beyond GDP: Closing the data gap to measure real progress',
    publisher: 'UN Trade and Development (UNCTAD)',
    year: '2026',
    url: 'https://unctad.org/news/beyond-gdp-closing-data-gap-measure-real-progress',
  },
  dealOverview2025: {
    short: 'DEAL, 2025',
    title: 'Doughnut in local governments: a global overview',
    publisher: 'DEAL (on a peer-reviewed article by L. Grcheva & M. Vianello)',
    year: '2025',
    url: 'https://doughnuteconomics.org/stories/doughnut-in-local-governments-a-global-overview',
  },
  dealCaseStudies: {
    title: 'Local Governments Case Studies',
    publisher: 'Doughnut Economics Action Lab (DEAL)',
    url: 'https://doughnuteconomics.org/tools/local-governments-case-studies',
  },
  dealCitiesGuide: {
    title: 'Cities & Regions: Let’s Get Started',
    publisher: 'Doughnut Economics Action Lab (DEAL)',
    year: '2023',
    url: 'https://doughnuteconomics.org/tools/210',
  },
  besharaDeal2025: {
    title: 'Rolling Out the Doughnut — interview with Leonora Grcheva (DEAL)',
    publisher: 'Beshara Magazine, Issue 28',
    year: '2025',
    url: 'https://besharamagazine.org/finance-global-affairs/kate-raworth-doughnut-economics-action-lab-leonora-grcheva/',
  },
  amsterdam: {
    title: 'Amsterdam City Doughnut',
    publisher: 'Amsterdam Donut Coalition & DEAL',
    year: '2020',
    url: 'https://doughnuteconomics.org/stories/1',
  },
  cnbcCities: {
    title: 'Amsterdam bet its post-Covid recovery on doughnut economics — more cities are now following suit',
    publisher: 'CNBC (syndicated by NBC)',
    year: '2021',
    url: 'https://www.nbcconnecticut.com/news/business/money-report/amsterdam-bet-its-post-covid-recovery-on-doughnut-economics-more-cities-are-now-following-suit/2452549/',
  },
  copenhagen2025: {
    title: 'Københavns Doughnut 2025',
    publisher: 'Københavns Kommune',
    year: '2025',
    url: 'https://www.kk.dk/sites/default/files/2025-06/Koebenhavns_Doughnut_2025-ua.pdf',
  },
  copenhagenMinutes2025: {
    title: 'Borgerrepræsentationen, møde 26.06.2025, punkt 5 (Københavns Doughnut 2025)',
    publisher: 'Københavns Kommune',
    year: '2025',
    url: 'https://www.kk.dk/dagsordener-og-referater/Borgerrepr%C3%A6sentationen/m%C3%B8de-26062025/referat/punkt-5',
  },
  copenhagenLimits2020: {
    title: 'Doughnut-modellen i Københavns Kommune — redegørelse og tiltag til implementering',
    publisher: 'Københavns Kommune, Økonomiforvaltningen',
    url: 'https://kk.dk/sites/default/files/agenda/3373c9f8-a4c4-4336-838f-3c884534bbb4/10525ddd-bcc3-4510-899c-0167b8139692-bilag-1.pdf',
  },
  glasgow: {
    title: 'Thriving Glasgow Portrait formally adopted',
    publisher: 'University of Glasgow',
    url: 'https://www.gla.ac.uk/news/headline_1022188_en.html',
  },
  glasgowStudy2026: {
    title: 'Using Doughnut Economics to structure whole-system thinking with multidisciplinary stakeholders',
    publisher: 'University of Glasgow (peer-reviewed)',
    year: '2026',
    url: 'https://eprints.gla.ac.uk/381493',
  },
  grenoble: {
    title: 'The Donut Theory: a new compass for Grenoble’s future?',
    publisher: 'City of Grenoble (via ANMT)',
    url: 'https://anmt.univ-amu.fr/en/publications/report-donut-theory-new-compass-grenobles-future-city-grenoble',
  },
  barcelona: {
    title: 'What is doughnut economics? — Barcelona moves towards a new economic model',
    publisher: 'Barcelona City Council',
    url: 'https://www.barcelona.cat/barcelona-pel-clima/en/barcelona-responds/introduction/what-doughnut-economics',
  },
  lviv: {
    title: 'Analysis of the Northern District of Lviv, Ukraine',
    publisher: 'DEAL community story (Restart team, Urban Innovation Lab)',
    url: 'https://doughnuteconomics.org/stories/analysis-of-the-northern-district-of-lviv-ukraine',
  },
  yerevan: {
    title: 'Reprioritizing priorities: Yerevan embraces “Doughnut mindset”',
    publisher: 'UNDP Armenia',
    year: '2022',
    url: 'https://www.undp.org/node/87846',
  },
  tfffLaunch: {
    short: 'COP30, 2025',
    title: 'Over USD 5.5 billion announced for Tropical Forest Forever Facility as 53 countries endorse the TFFF launch declaration',
    publisher: 'COP30 Brasil',
    year: '2025',
    url: 'https://cop30.br/en/news-about-cop30/over-usd-5-5-billion-announced-for-tropical-forest-forever-facility-as-53-countries-endorse-the-historic-tfff-launch-declaration',
  },
  tfffWri: {
    title: 'Financing nature conservation: the Tropical Forest Forever Facility',
    publisher: 'World Resources Institute',
    year: '2025',
    url: 'https://www.wri.org/insights/financing-nature-conservation-tropical-forest-forever-facility',
  },
  tfffUndp: {
    title: 'Tropical forest countries take the lead to mobilize finance for climate action',
    publisher: 'UNDP',
    year: '2025',
    url: 'https://www.undp.org/blog/tropical-forest-countries-take-lead-mobilize-finance-climate-action',
  },
  tfffMongabay: {
    title: 'Cautious optimism greets new global forest fund at COP30',
    publisher: 'Mongabay',
    year: '2025',
    url: 'https://news.mongabay.com/short-article/cautious-optimism-greets-new-global-forest-fund-at-cop30/',
  },
  tfffNorway: {
    title: 'Norway pledges $3bn in boost for Brazil-led tropical forest fund',
    publisher: 'Climate Home News',
    year: '2025',
    url: 'https://climatechangenews.com/2025/11/06/norway-pledges-3bn-in-boost-for-brazil-led-tropical-forest-fund/',
  },
  tfffNetherlands: {
    title: 'Netherlands pledges $500 million to help conserve tropical forests',
    publisher: 'Mongabay',
    year: '2026',
    url: 'https://news.mongabay.com/short-article/2026/10/netherlands-pledges-500-million-to-help-conserve-tropical-forests/',
  },
  hlegUpdate2026: {
    short: 'UN Statistics Division, 2026',
    title: 'Report of the High-Level Expert Group on Beyond GDP: Counting What Counts — briefing (19 May 2026)',
    publisher: 'UN Statistics Division',
    year: '2026',
    url: 'https://unstats.un.org/sdgs/files/meetings/hlg-meeting-42/Beyond%20GDP%20report%20update%20(prepared%20for%20HLG-PCCB42).pdf',
  },
  maniyur: {
    title: 'Doughnut Economics Based Budget in Maniyur GP',
    publisher: 'DEAL community story (Maniyur Gram Panchayat, Kerala)',
    year: '2026',
    url: 'https://doughnuteconomics.org/stories/doughnut-economics-based-budget-in-maniyur-gp',
  },
  dealCitiesTheme: {
    title: 'Cities & Regions — including the Dos and Don’ts for local governments',
    publisher: 'Doughnut Economics Action Lab (DEAL)',
    url: 'https://doughnuteconomics.org/themes/cities-regions',
  },
  dealPrinciples: {
    title: 'Principles & Guidelines (licence, trademark and principles of practice)',
    publisher: 'Doughnut Economics Action Lab (DEAL)',
    url: 'https://doughnuteconomics.org/license',
  },
  tfffWiki: {
    short: 'Wikipedia, Nov 2026',
    title: 'Tropical Forest Forever Facility',
    publisher: 'Wikipedia (as of November 2026, citing TFFF Watch and Reuters)',
    year: '2026',
    url: 'https://en.wikipedia.org/wiki/Tropical_Forest_Forever_Facility',
  },
  tfffDutch2026: {
    title: 'With new $500m Dutch contribution, TFFF pledges rise to $7.8 billion',
    publisher: 'Plans for the Planet (F. Finkbeiner, P. Das)',
    year: '2026',
    url: 'https://plansfortheplanet.substack.com/p/with-new-500m-dutch-contribution',
  },
  tfffWatch: {
    title: 'TFFF Watch — news and investment tracker',
    publisher: 'TFFF Watch',
    url: 'https://tfffwatch.org/',
  },
  milanovic2017: {
    title: 'The illusion of “degrowth” in a poor and unequal world (2017 essay, republished 2025)',
    publisher: 'Branko Milanovic — Stone Center on Socio-Economic Inequality, CUNY',
    year: '2017',
    url: 'https://stonecenter.gc.cuny.edu/the-illusion-of-degrowth-in-a-poor-and-unequal-world/',
  },
  raworthImf2024: {
    title: 'A New Compass for Economics (Finance & Development, March 2024)',
    publisher: 'Kate Raworth — International Monetary Fund',
    year: '2024',
    url: 'https://www.imf.org/en/Publications/fandd/issues/2024/03/Point-of-view-a-new-compass-for-economics-Kate-Raworth',
  },
  jacobin2021: {
    title: 'Doughnut Economics Has a Hole at Its Core',
    publisher: 'Jacobin',
    year: '2021',
    url: 'https://jacobin.com/2021/09/doughnut-economics-raworth-amsterdam-capitalism-socialism',
  },
  turnerWills2022: {
    title: 'Downscaling doughnut economics for sustainability governance (Current Opinion in Environmental Sustainability 56)',
    publisher: 'R. A. Turner, J. Wills — University of Exeter',
    year: '2022',
    url: 'https://doi.org/10.1016/j.cosust.2022.101180',
  },
  montreal1987: {
    title: 'The Montreal Protocol on Substances that Deplete the Ozone Layer',
    publisher: 'UN Environment Programme, Ozone Secretariat',
    year: '1987',
    url: 'https://ozone.unep.org/treaties/montreal-protocol',
  },
  critiqueGrowth: {
    title: 'The Limits to Growth Agnosticism: A Critical Analysis of Doughnut Economics in Theory and in Practice',
    publisher: 'R. P. Paluch-Edwards (thesis, indexed by FAO AGRIS)',
    year: '2025',
    url: 'https://agris.fao.org/search/en/providers/125307/records/682f43f9d0cf3796e6216771',
  },
  critiqueSouth: {
    title: 'Reimagining doughnut economics for the Global South',
    publisher: 'World Economic Forum (opinion)',
    year: '2025',
    url: 'https://www.weforum.org/stories/2025/09/reimagining-doughnut-economics-global-south',
  },
  critiqueDecolonial: {
    title: 'Doughnut economics, degrowth and decoloniality. New directions for the Doughnut Portrait method (Local Environment)',
    publisher: 'P. Chatterton, M. Büchs et al.',
    year: '2026',
    url: 'https://eprints.whiterose.ac.uk/id/eprint/237781',
  },
  critiquePbBiodiversity: {
    title: 'Boundaries for biodiversity: the implausible science of a “safe operating space” (Montoya, Donohue & Pimm, TREE)',
    publisher: 'Trinity College Dublin',
    year: '2018',
    url: 'https://www.tcd.ie/news_events/articles/boundaries-for-biodiversity-the-implausible-science-of-a-safe-operating-space/',
  },
  pbResponse: {
    title: 'A fundamental misrepresentation of the Planetary Boundaries framework',
    publisher: 'Stockholm Resilience Centre',
    year: '2017',
    url: 'https://stockholmresilience.org/research/research-news/2017-11-20-a-fundamental-misrepresentation-of-the-planetary-boundaries-framework.html',
  },
  biermannKim2020: {
    title: 'The Boundaries of the Planetary Boundary Framework: A Critical Appraisal (Annual Review of Environment and Resources)',
    publisher: 'F. Biermann, R. E. Kim',
    year: '2020',
    url: 'https://dspace.library.uu.nl/bitstream/handle/1874/409312/annurev_environ_012320_080337.pdf',
  },
  carnegie2022: {
    title: 'Can cities use the Doughnut model to hack liberal democracy?',
    publisher: 'Carnegie Europe',
    year: '2022',
    url: 'https://carnegieendowment.org/europe/research/2022/02/can-cities-use-the-doughnut-model-to-hack-liberal-democracy',
  },
  eeioa: {
    title: 'Environmentally extended input–output analysis',
    publisher: 'Wikipedia',
    url: 'https://en.wikipedia.org/wiki/Environmentally_extended_input%E2%80%93output_analysis',
  },
  exiobase: {
    title: 'Global Sustainability Accounting — Developing EXIOBASE for Multi-Regional Footprint Analysis (Sustainability 7(1))',
    publisher: 'R. Wood et al.',
    year: '2015',
    url: 'https://doi.org/10.3390/su7010138',
  },
  mrioDifferences: {
    title: 'Structural production layer decomposition: comparing EXIOBASE, Eora, GTAP and WIOD carbon footprints',
    publisher: 'White Rose Research Online',
    year: '2018',
    url: 'https://eprints.whiterose.ac.uk/135257/1/_03___09___2018_Structural.pdf',
  },
  leontiefNobel: {
    title: 'Wassily Leontief — Facts (Prize in Economic Sciences 1973)',
    publisher: 'NobelPrize.org',
    year: '1973',
    url: 'https://www.nobelprize.org/prizes/economic-sciences/1973/leontief/facts/',
  },
  fullerManual: {
    title: 'Operating Manual for Spaceship Earth',
    publisher: 'R. Buckminster Fuller — Southern Illinois University Press',
    year: '1969',
  },
  korzybskiManhood: {
    title: 'Manhood of Humanity: The Science and Art of Human Engineering',
    publisher: 'Alfred Korzybski — E. P. Dutton (Project Gutenberg eBook #25457)',
    year: '1921',
    url: 'https://www.gutenberg.org/ebooks/25457',
  },
  frankfurt1987: {
    title: 'Equality as a Moral Ideal (Ethics, vol. 98, no. 1)',
    publisher: 'Harry G. Frankfurt',
    year: '1987',
  },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof RAW_SOURCES;
export const SOURCES: Record<SourceId, Source> = RAW_SOURCES;

export const SOURCE_IDS = Object.keys(SOURCES) as SourceId[];
