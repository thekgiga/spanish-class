/**
 * Single source of truth for the four Elite Education services.
 * Consumed by: Usluge dropdown + mobile menu (via navigation.config), homepage
 * ServiceCardGrid (HOME_SERVICES), Usluge page ServiceDetail ×4, footer links.
 * Adding a service = one entry here. Keys are fully qualified (`ns:key`).
 */
import type { LucideIcon } from 'lucide-react';
import { BookOpen, Compass, GraduationCap, Plane } from 'lucide-react';
import type { CtaTarget, I18nListKey } from './ctas';

export type ServiceId = 'studije' | 'spanski' | 'kampovi' | 'konsultacije';

/** Homepage card copy — `home:ee.services.cards.<id>.*`. */
export interface ServiceCardKeys {
  title: string;
  tagline: string;
  body: string;
  /** string[] (3 items) */
  checklist: I18nListKey;
}

/** Usluge page copy — `services:ee.items.<id>.*`. */
export interface ServicePageKeys {
  title: string;
  tagline: string;
  /** string[] of paragraphs (1–2) */
  intro: I18nListKey;
  /** string[] of bullet points (4–5) */
  bullets: I18nListKey;
  /** italic closing line */
  closing: string;
  cta: string;
  imageAlt: string;
}

export interface ServiceConfig {
  id: ServiceId;
  /** DOM id of the section on /services (no '#'). */
  anchor: string;
  /** Route incl. anchor, e.g. '/services#studije'. */
  to: string;
  icon: LucideIcon;
  /** Display numeral, '01'…'04'. */
  numeral: string;
  /** Homepage shows the first 3 (as in the mock). */
  showOnHome: boolean;
  /** Where the service's primary CTA on /services points. */
  ctaTarget: CtaTarget;
  i18n: {
    /** Dropdown / mobile menu / footer label — `common:ee.nav.servicesItems.<id>`. */
    navLabel: string;
    /** Present only when showOnHome. */
    card?: ServiceCardKeys;
    page: ServicePageKeys;
  };
}

/** Shared homepage card link label ("Saznajte više") and its aria label (`{{title}}`). */
export const SERVICE_CARD_LINK_KEY = 'home:ee.services.cardLink';
export const SERVICE_CARD_LINK_ARIA_KEY = 'home:ee.services.cardLinkAria';

const cardKeys = (id: ServiceId): ServiceCardKeys => {
  const base = `home:ee.services.cards.${id}`;
  return {
    title: `${base}.title`,
    tagline: `${base}.tagline`,
    body: `${base}.body`,
    checklist: `${base}.checklist`,
  };
};

const pageKeys = (id: ServiceId): ServicePageKeys => {
  const base = `services:ee.items.${id}`;
  return {
    title: `${base}.title`,
    tagline: `${base}.tagline`,
    intro: `${base}.intro`,
    bullets: `${base}.bullets`,
    closing: `${base}.closing`,
    cta: `${base}.cta`,
    imageAlt: `${base}.imageAlt`,
  };
};

const navLabel = (id: ServiceId): string => `common:ee.nav.servicesItems.${id}`;

export const SERVICES: readonly ServiceConfig[] = [
  {
    id: 'studije',
    anchor: 'studije',
    to: '/services#studije',
    icon: GraduationCap,
    numeral: '01',
    showOnHome: true,
    ctaTarget: 'consultation',
    i18n: { navLabel: navLabel('studije'), card: cardKeys('studije'), page: pageKeys('studije') },
  },
  {
    id: 'spanski',
    anchor: 'spanski',
    to: '/services#spanski',
    icon: BookOpen,
    numeral: '02',
    showOnHome: true,
    ctaTarget: 'consultation',
    i18n: { navLabel: navLabel('spanski'), card: cardKeys('spanski'), page: pageKeys('spanski') },
  },
  {
    id: 'kampovi',
    anchor: 'kampovi',
    to: '/services#kampovi',
    icon: Plane,
    numeral: '03',
    showOnHome: true,
    ctaTarget: 'consultation',
    i18n: { navLabel: navLabel('kampovi'), card: cardKeys('kampovi'), page: pageKeys('kampovi') },
  },
  {
    id: 'konsultacije',
    anchor: 'konsultacije',
    to: '/services#konsultacije',
    icon: Compass,
    numeral: '04',
    showOnHome: false,
    ctaTarget: 'consultation',
    i18n: { navLabel: navLabel('konsultacije'), page: pageKeys('konsultacije') },
  },
];

export const HOME_SERVICES: readonly ServiceConfig[] = SERVICES.filter((s) => s.showOnHome);

export function getService(id: ServiceId): ServiceConfig {
  const service = SERVICES.find((s) => s.id === id);
  if (!service) throw new Error(`Unknown service id: ${id}`);
  return service;
}

/** Usluge page hero + SEO keys. */
export const SERVICES_PAGE_KEYS = {
  hero: {
    eyebrow: 'services:ee.hero.eyebrow',
    title: 'services:ee.hero.title',
    lead: 'services:ee.hero.lead',
    ctaPrimary: 'services:ee.hero.ctaPrimary',
    imageAlt: 'services:ee.hero.imageAlt',
  },
  seo: { title: 'services:ee.seo.title', description: 'services:ee.seo.description' },
} as const;
