/**
 * Approved photography for the Elite Education public site.
 * Placeholders still live in ./placeholders.ts until the client supplies them.
 */
import type { HeroImage } from './HeroSplit';

const HERO_MADRID = '/imgs/elite/hero';

export const MEDIA_ASSETS = {
  /**
   * Gran Vía + Metropolis building, Madrid, at sunset — homepage hero.
   * Source: Unsplash, photo by Florian Wehde (Unsplash License: free for
   * commercial use, attribution not required). Art-directed crop 2200×938
   * from the 2400×1600 original (subject in the left third → use with
   * HeroSplit imageLayout="split").
   */
  heroMadrid: {
    src: `${HERO_MADRID}/hero-madrid-1440.webp`,
    srcSet: `${HERO_MADRID}/hero-madrid-960.webp 960w, ${HERO_MADRID}/hero-madrid-1440.webp 1440w, ${HERO_MADRID}/hero-madrid-2200.webp 2200w`,
    width: 2200,
    height: 938,
  },
} as const satisfies Record<string, Omit<HeroImage, 'alt'>>;
