/**
 * Elite Guide hub/article configuration: theme anchors + icons, the
 * "Odakle biste želeli da počnete?" pathways, and which service each article's
 * CTA promotes. Keys are fully qualified (`ns:key`). Article metadata itself
 * lives in src/content/elite-guide/index.ts (GUIDE_ARTICLES).
 */
import type { LucideIcon } from 'lucide-react';
import { BookOpen, Compass, GraduationCap, MapPin, Tent } from 'lucide-react';
import type { GuideArticleMeta, GuideTheme } from '@/content/elite-guide';
import { CTA_TARGETS } from './ctas';
import type { ServiceId } from './services.config';

/** DOM id of the hub "Priče i iskustva" section — derived from CTA_TARGETS.guideStories so the nav link always lands. */
export const GUIDE_STORIES_ANCHOR = CTA_TARGETS.guideStories.split('#')[1] ?? 'price-i-iskustva';

export interface GuideThemeConfig {
  theme: GuideTheme;
  /** DOM id on the hub (no '#') */
  anchor: string;
  icon: LucideIcon;
  labelKey: string;
  descriptionKey: string;
}

export const GUIDE_THEMES: Record<GuideTheme, GuideThemeConfig> = {
  study: {
    theme: 'study',
    anchor: 'guide-study',
    icon: GraduationCap,
    labelKey: 'elite-guide:themes.study.label',
    descriptionKey: 'elite-guide:themes.study.description',
  },
  language: {
    theme: 'language',
    anchor: 'guide-language',
    icon: BookOpen,
    labelKey: 'elite-guide:themes.language.label',
    descriptionKey: 'elite-guide:themes.language.description',
  },
  living: {
    theme: 'living',
    anchor: 'guide-living',
    icon: MapPin,
    labelKey: 'elite-guide:themes.living.label',
    descriptionKey: 'elite-guide:themes.living.description',
  },
  stories: {
    theme: 'stories',
    anchor: GUIDE_STORIES_ANCHOR,
    icon: Compass,
    labelKey: 'elite-guide:themes.stories.label',
    descriptionKey: 'elite-guide:themes.stories.description',
  },
};

/** Themes grouped under the hub "Q&A" section (stories get their own section). */
export const GUIDE_QA_THEMES: readonly GuideTheme[] = ['study', 'language', 'living'];

export interface GuidePathwayConfig {
  id: 'study' | 'language' | 'camps';
  icon: LucideIcon;
  titleKey: string;
  descriptionKey: string;
  /** hub anchor link */
  to: string;
}

export const GUIDE_PATHWAYS: readonly GuidePathwayConfig[] = [
  {
    id: 'study',
    icon: GraduationCap,
    titleKey: 'elite-guide:ee.paths.study.title',
    descriptionKey: 'elite-guide:ee.paths.study.description',
    to: `${CTA_TARGETS.guide}#${GUIDE_THEMES.study.anchor}`,
  },
  {
    id: 'language',
    icon: BookOpen,
    titleKey: 'elite-guide:ee.paths.language.title',
    descriptionKey: 'elite-guide:ee.paths.language.description',
    to: `${CTA_TARGETS.guide}#${GUIDE_THEMES.language.anchor}`,
  },
  {
    id: 'camps',
    icon: Tent,
    titleKey: 'elite-guide:ee.paths.camps.title',
    descriptionKey: 'elite-guide:ee.paths.camps.description',
    to: CTA_TARGETS.guideStories,
  },
];

/** Article `ctaTarget` → the service promoted in the article aside. */
export const GUIDE_CTA_SERVICE: Record<GuideArticleMeta['ctaTarget'], ServiceId> = {
  studies: 'studije',
  language: 'spanski',
  camps: 'kampovi',
  consultation: 'konsultacije',
};

/** Shared Elite Guide copy keys (hub + article pages). */
export const GUIDE_KEYS = {
  seoTitle: 'elite-guide:ee.seo.title',
  seoDescription: 'elite-guide:ee.seo.description',
  articleSeoTitle: 'elite-guide:meta_title',
  articleSeoDescription: 'elite-guide:meta_description',
  heroEyebrow: 'elite-guide:ee.hub.eyebrow',
  heroTitle: 'elite-guide:ee.hub.title',
  heroLead: 'elite-guide:ee.hub.lead',
  heroImageAlt: 'elite-guide:ee.hub.imageAlt',
  ideaTitle: 'elite-guide:ee.idea.title',
  ideaBody: 'elite-guide:ee.idea.body',
  ideaButton: 'elite-guide:ee.idea.button',
  pathsHeading: 'elite-guide:ee.paths.heading',
  qaTitle: 'elite-guide:ee.qa.title',
  storiesTitle: 'elite-guide:ee.stories.title',
  storiesLead: 'elite-guide:ee.stories.lead',
  readArticle: 'elite-guide:ee.readArticle',
  readingTime: 'common:ee.readingTime',
  breadcrumbHome: 'elite-guide:article.breadcrumb_home',
  breadcrumbGuide: 'elite-guide:article.breadcrumb_guide',
  backToGuide: 'elite-guide:article.back_to_guide',
  related: 'elite-guide:article.related_label',
  ctaTitle: 'elite-guide:article.cta_label',
  ctaBody: 'elite-guide:article.cta_body',
  ctaButton: 'elite-guide:article.cta_button',
  fallbackNote: 'elite-guide:article.fallback_lang_note',
  /* Not-found state reuses existing keys (no dedicated 404 copy yet). */
  notFoundTitle: 'elite-guide:hub.articles_empty',
  notFoundLead: 'elite-guide:hub.hero_subtitle',
  notFoundSuggestions: 'elite-guide:start_here.title',
  asideEyebrow: 'common:ee.nav.services',
  asideLink: 'home:ee.services.cardLink',
  asideCta: 'common:ee.nav.cta',
} as const;
