/** Homepage / FAQ page questions, each deep-linking to its Elite Guide article. */
import { articleHref } from './ctas';

export type FaqId = 'unedasiss' | 'dele' | 'costs' | 'level' | 'city';

export interface FaqItemConfig {
  id: FaqId;
  /** Slug in src/content/elite-guide/index.ts */
  articleSlug: string;
  /** Precomputed '/elite-guide/<slug>' */
  articleTo: string;
  i18n: { question: string; answer: string };
}

const item = (id: FaqId, articleSlug: string): FaqItemConfig => ({
  id,
  articleSlug,
  articleTo: articleHref(articleSlug),
  i18n: { question: `home:ee.faq.items.${id}.q`, answer: `home:ee.faq.items.${id}.a` },
});

export const FAQ_ITEMS: readonly FaqItemConfig[] = [
  item('unedasiss', 'unedasiss'),
  item('dele', 'dele-ili-siele'),
  item('costs', 'troskovi-studija'),
  item('level', 'nivo-spanskog'),
  item('city', 'koji-grad'),
];

export const FAQ_SECTION_KEYS = {
  title: 'home:ee.faq.title',
  readArticle: 'home:ee.faq.readArticle',
  pageSeoTitle: 'home:ee.faqPage.seo.title',
  pageSeoDescription: 'home:ee.faqPage.seo.description',
} as const;

/** /faq page copy (`home:ee.faqPage.*`); the hero photo alt reuses the homepage key. */
export const FAQ_PAGE_KEYS = {
  heroEyebrow: 'home:ee.faqPage.hero.eyebrow',
  heroTitle: 'home:ee.faqPage.hero.title',
  heroImageAlt: 'home:ee.hero.imageAlt',
  listTitle: 'home:ee.faqPage.listTitle',
  bannerEyebrow: 'home:ee.faqPage.banner.eyebrow',
  bannerTitle: 'home:ee.faqPage.banner.title',
  bannerBody: 'home:ee.faqPage.banner.body',
  bannerButton: 'home:ee.hero.ctaPrimary',
} as const;
