import type { RouteKey } from '../content/types';
import type { SourceId } from './sources';

export type FindId = 'oxfam2012' | 'montreal1987' | 'leontief1973' | 'glasgow44' | 'amsterdam2020' | 'gutenberg';

/** Six small facts tucked into pages; /about lists every one, so nothing is lost to a visitor who never finds them. */
export const FINDS: { id: FindId; route: RouteKey; source: SourceId }[] = [
  { id: 'oxfam2012', route: 'what', source: 'raworthOxfam' },
  { id: 'montreal1987', route: 'why', source: 'montreal1987' },
  { id: 'leontief1973', route: 'count', source: 'leontiefNobel' },
  { id: 'glasgow44', route: 'forYou', source: 'glasgow' },
  { id: 'amsterdam2020', route: 'proof', source: 'amsterdam' },
  { id: 'gutenberg', route: 'act', source: 'korzybskiManhood' },
];
