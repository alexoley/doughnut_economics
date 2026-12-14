import {
  Baby,
  Briefcase,
  Building2,
  Coins,
  Compass,
  GraduationCap,
  HandHeart,
  Heart,
  HeartPulse,
  House,
  Landmark,
  Leaf,
  Megaphone,
  Scale,
  Shield,
  Sparkles,
  Sprout,
  Users,
  Wallet,
  Wind,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { AudienceId } from '../content/types';

export const AUDIENCE_ORDER: AudienceId[] = ['poor', 'middle', 'rich', 'child', 'teen', 'adult', 'senior'];

/** One icon per benefit, in the same order as the content arrays. */
export const BENEFIT_ICONS: Record<AudienceId, LucideIcon[]> = {
  poor: [House, HeartPulse, Zap, Megaphone],
  middle: [Scale, Building2, Wrench, Wallet],
  rich: [Landmark, Wind, Sparkles, Compass],
  child: [Wind, Leaf, Heart, Sprout],
  teen: [Compass, Briefcase, Scale, Megaphone],
  adult: [Shield, HeartPulse, House, Coins],
  senior: [HandHeart, Users, Building2, GraduationCap],
};

export const AUDIENCE_ICONS: Record<AudienceId, LucideIcon> = {
  poor: Wallet,
  middle: House,
  rich: Landmark,
  child: Baby,
  teen: Compass,
  adult: Briefcase,
  senior: HandHeart,
};
