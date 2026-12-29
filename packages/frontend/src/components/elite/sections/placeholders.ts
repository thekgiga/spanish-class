/**
 * Placeholder imagery for the Elite Education sections.
 * The client supplies the real assets later (plan §5, §12). Every placeholder
 * lives here so `grep PLACEHOLDER` finds all of them in one place.
 */
import type { HeroImage } from './HeroSplit';

// PLACEHOLDER — replace with client asset (plan §12)
export const PLACEHOLDER_ASSETS = {
  /** Golden-hour sky + abstract skyline (no text). Real asset: ≥2880×1100 hero photo + mobile crop. */
  hero: {
    src: '/imgs/elite/placeholders/hero-placeholder.svg',
    width: 2400,
    height: 1000,
  },
} as const satisfies Record<string, Omit<HeroImage, 'alt'>>;
