import type { CityId, CityRole } from '../content/types';
import type { SourceId } from './sources';

export interface City {
  id: CityId;
  /** [longitude, latitude] */
  coords: [number, number];
  roles: CityRole[];
  source: SourceId;
  inEurope: boolean;
}

/**
 * Examples named in DEAL's 2025 overview of local government practice,
 * plus Yerevan (UNDP Armenia) and Maniyur (DEAL story, 2026). Not an exhaustive register.
 */
export const CITIES: City[] = [
  { id: 'amsterdam', coords: [4.9, 52.37], roles: ['pioneer', 'visioning'], source: 'amsterdam', inEurope: true },
  { id: 'copenhagen', coords: [12.57, 55.68], roles: ['diagnostic'], source: 'copenhagen2025', inEurope: true },
  { id: 'brussels', coords: [4.35, 50.85], roles: ['diagnostic', 'visioning'], source: 'cnbcCities', inEurope: true },
  { id: 'grenoble', coords: [5.72, 45.19], roles: ['diagnostic'], source: 'grenoble', inEurope: true },
  { id: 'barcelona', coords: [2.17, 41.39], roles: ['diagnostic', 'visioning'], source: 'barcelona', inEurope: true },
  { id: 'glasgow', coords: [-4.25, 55.86], roles: ['compass'], source: 'glasgow', inEurope: true },
  { id: 'lviv', coords: [24.03, 49.84], roles: ['impact'], source: 'lviv', inEurope: true },
  { id: 'cornwall', coords: [-5.05, 50.26], roles: ['impact'], source: 'dealOverview2025', inEurope: true },
  { id: 'valence', coords: [4.89, 44.93], roles: ['impact'], source: 'dealOverview2025', inEurope: true },
  { id: 'badNauheim', coords: [8.75, 50.37], roles: ['compass'], source: 'dealOverview2025', inEurope: true },
  { id: 'tomelilla', coords: [13.95, 55.54], roles: ['diagnostic', 'visioning'], source: 'dealOverview2025', inEurope: true },
  { id: 'yerevan', coords: [44.51, 40.18], roles: ['diagnostic'], source: 'yerevan', inEurope: false },
  { id: 'nanaimo', coords: [-123.94, 49.17], roles: ['compass'], source: 'cnbcCities', inEurope: false },
  { id: 'portland', coords: [-122.68, 45.52], roles: ['pioneer', 'visioning'], source: 'dealOverview2025', inEurope: false },
  { id: 'philadelphia', coords: [-75.17, 39.95], roles: ['pioneer'], source: 'dealOverview2025', inEurope: false },
  { id: 'mexicoCity', coords: [-99.13, 19.43], roles: ['diagnostic'], source: 'dealOverview2025', inEurope: false },
  { id: 'ipoh', coords: [101.08, 4.6], roles: ['compass'], source: 'dealOverview2025', inEurope: false },
  { id: 'thimphu', coords: [89.64, 27.47], roles: ['visioning'], source: 'dealOverview2025', inEurope: false },
  { id: 'maniyur', coords: [75.63, 11.59], roles: ['compass'], source: 'maniyur', inEurope: false },
];
