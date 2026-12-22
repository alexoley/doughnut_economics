import {
  Bird,
  Briefcase,
  Bus,
  CloudFog,
  Droplet,
  Droplets,
  Equal,
  FlaskConical,
  GraduationCap,
  HandHeart,
  HeartPulse,
  House,
  Scale,
  Sprout,
  Thermometer,
  Trees,
  Umbrella,
  Vote,
  Waves,
  Wheat,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { CeilingId, NeedId } from '../content/types';
import type { SourceId } from './sources';

/** Clockwise from the top, in the order of Fanning & Raworth (2025), Table 1. */
export const NEED_ORDER: NeedId[] = [
  'food',
  'health',
  'education',
  'incomeWork',
  'water',
  'energy',
  'connectivity',
  'housing',
  'equality',
  'socialCohesion',
  'politicalVoice',
  'peaceJustice',
];

export const CEILING_ORDER: CeilingId[] = [
  'climate',
  'oceanAcid',
  'chemical',
  'nitrogenPhosphorus',
  'freshwater',
  'land',
  'biodiversity',
  'airPollution',
  'ozone',
];

export const NEED_ICONS: Record<NeedId, LucideIcon> = {
  food: Wheat,
  health: HeartPulse,
  education: GraduationCap,
  incomeWork: Briefcase,
  water: Droplet,
  energy: Zap,
  connectivity: Bus,
  housing: House,
  equality: Equal,
  socialCohesion: HandHeart,
  politicalVoice: Vote,
  peaceJustice: Scale,
};

export const CEILING_ICONS: Record<CeilingId, LucideIcon> = {
  climate: Thermometer,
  oceanAcid: Waves,
  chemical: FlaskConical,
  nitrogenPhosphorus: Sprout,
  freshwater: Droplets,
  land: Trees,
  biodiversity: Bird,
  airPollution: CloudFog,
  ozone: Umbrella,
};
/**
 * Planetary Health Check 2025 (PIK / Stockholm Resilience Centre):
 * seven of nine boundaries breached; only ozone and aerosols within limits.
 */
export const CEILING_STATUS_2025: Record<CeilingId, 'breached' | 'within'> = {
  climate: 'breached',
  oceanAcid: 'breached',
  chemical: 'breached',
  nitrogenPhosphorus: 'breached',
  freshwater: 'breached',
  land: 'breached',
  biodiversity: 'breached',
  airPollution: 'within',
  ozone: 'within',
};

export const DOUGHNUT_SOURCES: SourceId[] = ['dealDoughnut', 'phc2025', 'fanningRaworth2025'];
