import {
  Bird,
  Briefcase,
  CloudFog,
  Droplet,
  Droplets,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  House,
  Network,
  Scale,
  Sprout,
  Thermometer,
  Trees,
  Umbrella,
  Users,
  VenusAndMars,
  Vote,
  Waves,
  Wheat,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { CeilingId, NeedId } from '../content/types';
import type { SourceId } from './sources';

/** Clockwise from the top, following Raworth's 2017 diagram grouping. */
export const NEED_ORDER: NeedId[] = [
  'water',
  'food',
  'health',
  'education',
  'incomeWork',
  'peaceJustice',
  'politicalVoice',
  'socialEquity',
  'genderEquality',
  'housing',
  'networks',
  'energy',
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
  peaceJustice: Scale,
  politicalVoice: Vote,
  socialEquity: Users,
  genderEquality: VenusAndMars,
  housing: House,
  networks: Network,
  energy: Zap,
  water: Droplet,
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

/** Emoji used only in the children's sections. */
export const CEILING_EMOJI: Record<CeilingId, string> = {
  climate: '🌡️',
  oceanAcid: '🐚',
  chemical: '🧴',
  nitrogenPhosphorus: '🌊',
  freshwater: '💧',
  land: '🌳',
  biodiversity: '🐝',
  airPollution: '🌫️',
  ozone: '☂️',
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
