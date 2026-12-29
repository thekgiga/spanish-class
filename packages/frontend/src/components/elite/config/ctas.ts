/**
 * Named CTA / link targets for the Elite Education public site.
 * Every Button or link that navigates somewhere references a target by NAME,
 * so a route change is a one-line edit here.
 * Plan: docs/redesign/elite-education-redesign-plan.md §0.1, §13.2.
 */
export const CTA_TARGETS = {
  home: '/',
  consultation: '/contact',
  contact: '/contact',
  services: '/services',
  about: '/about',
  collaboration: '/about#saradnja',
  /** Homepage "Španija iz prve ruke" banner → 4th service (personal-experience consultations). */
  firstHand: '/services#konsultacije',
  guide: '/elite-guide',
  /** Elite Guide "Priče i iskustva" section (nav item "Španija iz prve ruke"). */
  guideStories: '/elite-guide#price-i-iskustva',
  faq: '/faq',
  whyUs: '/elite-guide/zasto-elite-education',
  login: '/login',
} as const;

export type CtaTarget = keyof typeof CTA_TARGETS;

export function ctaHref(target: CtaTarget): string {
  return CTA_TARGETS[target];
}

/** Builds the Elite Guide article route for a slug from src/content/elite-guide/index.ts. */
export function articleHref(slug: string): string {
  return `${CTA_TARGETS.guide}/${slug}`;
}

/**
 * i18next namespaces used by the Elite public site. Config files reference
 * fully-qualified keys (`'<ns>:ee.…'`), so components should load these via
 * `useTranslation(ELITE_NAMESPACES)` (or the subset they need).
 */
export const ELITE_NAMESPACES = ['common', 'home', 'about', 'services', 'elite-guide'] as const;
export type EliteNamespace = (typeof ELITE_NAMESPACES)[number];

/**
 * Marker type for keys whose value is a string[] in the locale files.
 * Read them with `t(key, { returnObjects: true }) as string[]`.
 */
export type I18nListKey = string;
