/**
 * Navigation data for MainNav, MobileNav and SiteFooter.
 * The Usluge children are DERIVED from SERVICES (single source of truth).
 */
import type { LucideIcon } from 'lucide-react';
import { CircleHelp, FileText, MapPin } from 'lucide-react';
import { CTA_TARGETS } from './ctas';
import type { CtaTarget } from './ctas';
import { SERVICES } from './services.config';

export interface NavChild {
  id: string;
  labelKey: string;
  to: string;
  icon: LucideIcon;
}

export interface NavItem {
  id: 'home' | 'about' | 'services' | 'guide' | 'contact';
  labelKey: string;
  /** Route of the item itself (for dropdown triggers: the hub page / active matching). */
  to?: string;
  /** Exact-match for active state (only '/' needs it). */
  end?: boolean;
  children?: NavChild[];
}

export const SERVICE_NAV_CHILDREN: NavChild[] = SERVICES.map((s) => ({
  id: s.id,
  labelKey: s.i18n.navLabel,
  to: s.to,
  icon: s.icon,
}));

export const GUIDE_NAV_CHILDREN: NavChild[] = [
  { id: 'blog', labelKey: 'common:ee.nav.guideItems.blog', to: CTA_TARGETS.guide, icon: FileText },
  { id: 'firstHand', labelKey: 'common:ee.nav.guideItems.firstHand', to: CTA_TARGETS.guideStories, icon: MapPin },
  { id: 'faq', labelKey: 'common:ee.nav.guideItems.faq', to: CTA_TARGETS.faq, icon: CircleHelp },
];

export const MAIN_NAV: NavItem[] = [
  { id: 'home', labelKey: 'common:ee.nav.home', to: CTA_TARGETS.home, end: true },
  { id: 'about', labelKey: 'common:ee.nav.about', to: CTA_TARGETS.about },
  { id: 'services', labelKey: 'common:ee.nav.services', to: CTA_TARGETS.services, children: SERVICE_NAV_CHILDREN },
  { id: 'guide', labelKey: 'common:ee.nav.guide', to: CTA_TARGETS.guide, children: GUIDE_NAV_CHILDREN },
  { id: 'contact', labelKey: 'common:ee.nav.contact', to: CTA_TARGETS.contact },
];

/** Gold header CTA. */
export const HEADER_CTA: { labelKey: string; target: CtaTarget } = {
  labelKey: 'common:ee.nav.cta',
  target: 'consultation',
};

/** "Prijava" text link (header, left of the CTA; also in the mobile menu). */
export const LOGIN_LINK = { labelKey: 'common:ee.nav.login', to: CTA_TARGETS.login } as const;

export type EliteLanguage = 'sr' | 'en' | 'es';

export interface LanguageOption {
  code: EliteLanguage;
  /** "SR" / "EN" / "ES" */
  shortKey: string;
  /** Native name */
  nameKey: string;
  /** "Prebacite na …" */
  ariaKey: string;
}

export const LANGUAGES: LanguageOption[] = (['sr', 'en', 'es'] as const).map((code) => ({
  code,
  shortKey: `common:ee.lang.${code}.short`,
  nameKey: `common:ee.lang.${code}.name`,
  ariaKey: `common:ee.lang.${code}.aria`,
}));

/** Misc chrome keys used by header / mobile nav. */
export const NAV_CHROME_KEYS = {
  ariaLabel: 'common:ee.nav.ariaLabel',
  submenuToggle: 'common:ee.nav.submenuToggle', // {{label}}
  openMenu: 'common:ee.nav.openMenu',
  closeMenu: 'common:ee.nav.closeMenu',
  mobileMenuLabel: 'common:ee.nav.mobileMenuLabel',
  skipToContent: 'common:ee.skipToContent',
  langLabel: 'common:ee.lang.label',
  langSwitcherAria: 'common:ee.lang.switcherAria',
  logoAlt: 'common:ee.logoAlt',
  wordmark: 'common:ee.wordmark',
  tagline: 'common:ee.tagline',
} as const;

export interface FooterLink {
  id: string;
  labelKey: string;
  /** null = page does not exist yet (render as plain text or hide). */
  to: string | null;
}

export interface FooterColumn {
  id: 'services' | 'guide' | 'company';
  headingKey: string;
  links: FooterLink[];
}

const toFooterLink = ({ id, labelKey, to }: NavChild | NavItem): FooterLink => ({
  id,
  labelKey,
  to: to ?? null,
});

export const FOOTER_NAV: FooterColumn[] = [
  { id: 'services', headingKey: 'common:ee.footer.columns.services', links: SERVICE_NAV_CHILDREN.map(toFooterLink) },
  { id: 'guide', headingKey: 'common:ee.footer.columns.guide', links: GUIDE_NAV_CHILDREN.map(toFooterLink) },
  {
    id: 'company',
    headingKey: 'common:ee.footer.columns.company',
    links: MAIN_NAV.filter((i) => !i.children).map(toFooterLink),
  },
];

/** Contact column. Values are PLACEHOLDER_* strings until the client supplies real details. */
export const FOOTER_CONTACT = [
  { id: 'email', labelKey: 'common:ee.footer.contact.emailLabel', valueKey: 'common:ee.footer.contact.email', hrefPrefix: 'mailto:' },
  { id: 'phone', labelKey: 'common:ee.footer.contact.phoneLabel', valueKey: 'common:ee.footer.contact.phone', hrefPrefix: 'tel:' },
  { id: 'location', labelKey: 'common:ee.footer.contact.locationLabel', valueKey: 'common:ee.footer.contact.location', hrefPrefix: null },
  { id: 'hours', labelKey: 'common:ee.footer.contact.hoursLabel', valueKey: 'common:ee.footer.contact.hours', hrefPrefix: null },
] as const;

/** Legal links — routes do not exist yet. */
export const FOOTER_LEGAL: FooterLink[] = [
  { id: 'privacy', labelKey: 'common:ee.footer.privacy', to: null },
  { id: 'cookies', labelKey: 'common:ee.footer.cookies', to: null },
  { id: 'terms', labelKey: 'common:ee.footer.terms', to: null },
];

export const FOOTER_KEYS = {
  ariaLabel: 'common:ee.footer.ariaLabel',
  tagline: 'common:ee.footer.tagline',
  blurb: 'common:ee.footer.blurb',
  contactHeading: 'common:ee.footer.columns.contact',
  socialLabel: 'common:ee.footer.social.label',
  cta: 'common:ee.footer.cta',
  legal: 'common:ee.footer.legal', // {{year}}
  backToTop: 'common:ee.footer.backToTop',
} as const;
