/**
 * FAQPage — /faq (plan §4.5). Composes ONLY from the @/components/elite barrel
 * + configs + i18n: compact hero → all FAQ_ITEMS (with Elite Guide article
 * links) → bordo CTA banner to the consultation form.
 */
import { useTranslation } from 'react-i18next';
import { SEOMeta } from '@/components/shared/SEOMeta';
import {
  ELITE_NAMESPACES,
  FAQ_ITEMS,
  FAQ_PAGE_KEYS,
  FAQ_SECTION_KEYS,
  FaqAccordion,
  FeatureBanner,
  HeroSplit,
  PLACEHOLDER_ASSETS,
  ctaHref,
} from '@/components/elite';

export function FAQPage() {
  const { t } = useTranslation(ELITE_NAMESPACES);

  return (
    <>
      <SEOMeta
        title={t(FAQ_SECTION_KEYS.pageSeoTitle)}
        description={t(FAQ_SECTION_KEYS.pageSeoDescription)}
        canonical={ctaHref('faq')}
        type="website"
      />

      <HeroSplit
        size="compact"
        eyebrow={t(FAQ_PAGE_KEYS.heroEyebrow)}
        title={t(FAQ_PAGE_KEYS.heroTitle)}
        image={{ ...PLACEHOLDER_ASSETS.hero, alt: t(FAQ_PAGE_KEYS.heroImageAlt) }}
      />

      <FaqAccordion title={t(FAQ_PAGE_KEYS.listTitle)} items={FAQ_ITEMS} defaultOpen={FAQ_ITEMS[0]?.id} />

      <FeatureBanner
        eyebrow={t(FAQ_PAGE_KEYS.bannerEyebrow)}
        title={t(FAQ_PAGE_KEYS.bannerTitle)}
        body={t(FAQ_PAGE_KEYS.bannerBody)}
        cta={{ label: t(FAQ_PAGE_KEYS.bannerButton), to: ctaHref('consultation') }}
      />
    </>
  );
}
