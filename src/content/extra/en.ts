import { findsEn } from './finds-en';
import { passOnEn } from './passon-en';
import { globeEn } from './globe-en';
import { yearsEn } from './years-en';
import { buildEn } from './build-en';
import { trimEn } from './trim-en';
import { exploreEn } from './explore-en';
import { countEn } from './count-en';
import { sandboxEn } from './sandbox-en';
import { skepticEn } from './skeptic-en';
import type { Extra } from './types';

export const extraEn: Extra = {
  names: {
    needs: {
      food: 'Food',
      health: 'Health',
      education: 'Education',
      incomeWork: 'Income and work',
      water: 'Water and sanitation',
      energy: 'Energy',
      connectivity: 'Connectivity',
      housing: 'Housing',
      equality: 'Equality',
      socialCohesion: 'Social cohesion',
      politicalVoice: 'Political voice',
      peaceJustice: 'Peace and justice',
    },
    ceilings: {
      climate: 'Climate change',
      oceanAcid: 'Ocean acidification',
      chemical: 'Chemical pollution',
      nitrogenPhosphorus: 'Nitrogen and phosphorus',
      freshwater: 'Freshwater',
      land: 'Land conversion',
      biodiversity: 'Biodiversity loss',
      airPollution: 'Air pollution (aerosols)',
      ozone: 'Ozone layer',
    },
  },
  home: {
    storyTitle: 'The world in four steps',
    chapters: [
      {
        kicker: 'The hole',
        title: 'Falling into the hole means going without',
        text: [
          'The hole in the middle is shortfall: not enough food, clean water, health care, a home or a say in decisions. On this world, where people miss out, the ground at the edge of the hole crumbles and windows go dark — in the same proportion as the data.',
          'The world is moving the right way, but slowly: the median share of people falling short went down from 47% in 2000 to 35% in 2022.',
        ],
        facts: [
          {
            fact: 'medianShortfall2022',
            label: 'of humanity fall short on basic needs (median across indicators, 2022) — around 3 billion people',
            source: 'fanningRaworth2025',
          },
        ],
      },
      {
        kicker: 'The ceiling',
        title: 'Press too hard and the glass cracks',
        text: [
          'A glass shell wraps the world: the limits of a stable planet — climate, water, soil, forests, the living web of species. Overshoot cracks the glass: the more pressure, the wider the cracks.',
          'Here things are getting worse: median overshoot rose from 75% beyond the ceiling in 2000 to 96% in 2022, and at least six of the nine boundaries are crossed.',
        ],
        facts: [
          { fact: 'medianOvershoot2022', label: 'median overshoot beyond the ecological ceiling, 2022', source: 'fanningRaworth2025' },
          { fact: 'boundariesAtLeast', label: 'of 9 planetary boundaries crossed (data to 2022)', source: 'fanningRaworth2025' },
        ],
      },
      {
        kicker: 'The dough',
        title: 'Between the two edges there is room for everyone',
        text: [
          'The dough is the safe and just space: enough for everyone, without breaking the planet. It is not a utopia and not a fixed recipe — it is a compass that shows both dangers at once.',
          'No country is inside yet. Of about 150 countries studied, none met everyone’s basic needs at a level of resource use the planet could sustain for all.',
        ],
        facts: [
          { fact: 'richestCountriesOvershoot', label: 'of yearly overshoot comes from the richest 20% of countries, home to 15% of people', source: 'fanningRaworth2025' },
          { fact: 'poorestCountriesShortfall', label: 'of shortfall falls on the poorest 40% of countries, home to 42% of people', source: 'fanningRaworth2025' },
        ],
      },
      {
        kicker: 'From above',
        title: 'Seen from above, it is a doughnut',
        text: [
          'Look down on the world and you get the picture Kate Raworth drew in 2012: 12 social foundations inside, 9 planetary boundaries outside, and the dough in between.',
          'The rest of the site shows how people use it — countries, cities, schools, families — and where the critics have a point.',
        ],
      },
    ],
    legendTitle: 'How to read the world',
    legend: {
      dark: 'Dark windows: the share of people missing out in that dimension',
      eroded: 'Ground eaten away by the hole: the same share, seen from the side',
      cracks: 'Glowing cracks: pressure beyond a planetary boundary',
      glass: 'Clear glass: still within the boundary',
    },
    worldHint: 'Tap the world to pick a dimension. The same choices are buttons on the “What is the doughnut” page.',
    ctaSandbox: 'Try to hold the balance',
  },
  world: {
    chosen: '{name}',
    clear: 'Clear the choice',
    dataYear: '2021–2022 averages',
    within: 'within the boundary',
    beyond: 'beyond the boundary',
    noData: 'no global data yet',
    sourceNote: 'Fanning & Raworth, Nature (2025), Tables 1–2',
  },
  skeptic: skepticEn,
  sandbox: sandboxEn,
  count: countEn,
  explore: exploreEn,
  trim: trimEn,
  build: buildEn,
  years: yearsEn,
  globe: globeEn,
  passOn: passOnEn,
  finds: findsEn,
  indicators: {
    undernourished: 'of people are undernourished',
    foodInsecurity: 'face moderate or severe food insecurity',
    under5: 'live in countries where more than 25 in 1,000 children die before age 5',
    healthCoverage: 'live in countries without good coverage of essential health services',
    illiteracy: 'of adults cannot read or write',
    secondary: 'of young adults (21–23) have not finished upper secondary school',
    poverty: 'live below the societal poverty line (half the national median income, at least $15 a day)',
    neet: 'of young people (15–24) are not in work, education or training',
    drinkingWater: 'lack safely managed drinking water',
    sanitation: 'lack safely managed sanitation',
    electricity: 'lack electricity',
    cleanCooking: 'lack clean fuels for cooking, heating and lighting',
    publicTransport: 'of city dwellers lack convenient public transport',
    internet: 'do not use the internet',
    slums: 'of city dwellers live in slums or informal settlements',
    genderGap: 'score on the Gender Inequality Index (gaps between women and men in health, empowerment and work)',
    racialInequality: 'racial and ethnic gaps: no global indicator tracks them yet',
    socialSupport: 'say they have no one to count on in times of trouble',
    palma: 'live in countries where the richest 10% get at least twice the income of the poorest 40%',
    autocracy: 'live in countries governed by an autocratic regime',
    corruption: 'perceive widespread corruption in government and business',
    homicide: 'live in countries with 5 or more homicides per 100,000 people',
    co2: 'CO₂ in the air (boundary: 350 ppm)',
    forcing: 'extra heat trapped by human activity (boundary: 1 W/m²)',
    aragonite: 'ocean acidity, measured by aragonite saturation (boundary: 80% of pre-industrial)',
    hazardousChemicals: 'hazardous chemicals produced (boundary: 5% of all chemicals made in 2000)',
    phosphorus: 'phosphorus fertiliser on land (boundary: 6.2 million tonnes a year)',
    nitrogen: 'nitrogen fertiliser on land (boundary: 62 million tonnes a year)',
    aerosols: 'difference in haze between the hemispheres (boundary: 0.1 aerosol optical depth)',
    blueWater: 'land where river and groundwater flows are disrupted (boundary: 10.2%)',
    greenWater: 'land where soil moisture is disrupted (boundary: 11.1%)',
    forestCover: 'forest lost (boundary: keep 75% of the original forest)',
    extinctions: 'rate of species extinctions (boundary: 10 per million species a year)',
    hanpp: 'share of the planet’s plant growth taken by people (boundary: 10%)',
    ozone: 'ozone layer (boundary: no more than 5% below its 1964–1980 level)',
  },
};
