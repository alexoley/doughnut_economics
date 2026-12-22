import type { YearsTexts } from './types';

export const yearsEn: YearsTexts = {
  title: 'The world in 2000 and in 2022',
  goal: 'Goal: switch between the two years and see which of the 35 indicators got better and which got worse.',
  lead: 'Both snapshots come from one study. The world, the bars and the table show the year you choose; the study compares these two points, so no line is drawn between them.',
  yearLabel: 'Year',
  socialSummary: 'Social foundation: {better} of {total} indicators got better, {worse} got worse.',
  ecoSummary: 'Ecological ceiling: {worse} of {total} indicators got worse, {better} got better.',
  socialTitle: 'Social foundation: people below each threshold',
  ecoTitle: 'Ecological ceiling: pressure on each boundary',
  marker: 'The thin mark on each bar shows {year}.',
  ecoNote: 'Ecological values: + means beyond the boundary, − means still within it.',
  capNote: 'Bars stop at +{cap}%; the number gives the full value.',
  noData: 'no data',
  tableSummary: 'The numbers as a table',
  tableCaption: 'All 35 indicators, around 2000 and around 2022',
  cols: { indicator: 'Indicator', trend: 'Trend' },
  trends: { improving: 'better', worsening: 'worse', noChange: 'about the same', unknown: 'unclear' },
  live: 'Showing {year}.',
};
