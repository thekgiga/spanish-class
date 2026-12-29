/**
 * ContactPage — /contact, target of every "Zakažite konsultaciju" CTA (plan §0.1 Q7b, §4.5).
 * Composes ONLY from the @/components/elite barrel + configs + i18n:
 * compact hero → ContactSection (multi-step consultation form + contact details;
 * `?service=<id>` preselects a service) → cream banner to /faq.
 */
import { useTranslation } from 'react-i18next';
import { SEOMeta } from '@/components/shared/SEOMeta';
import {
  CONTACT_PAGE_KEYS,
  ContactSection,
  ELITE_NAMESPACES,
  FeatureBanner,
  HeroSplit,
  PLACEHOLDER_ASSETS,
  ctaHref,
} from '@/components/elite';

export function ContactPage() {
  const { t } = useTranslation(ELITE_NAMESPACES);
  const reassurance = t(CONTACT_PAGE_KEYS.aside.reassurance, { returnObjects: true }) as string[];

  return (
    <>
      <SEOMeta
        title={t(CONTACT_PAGE_KEYS.seo.title)}
        description={t(CONTACT_PAGE_KEYS.seo.description)}
        canonical={ctaHref('contact')}
        type="website"
      />

      <HeroSplit
        size="compact"
        eyebrow={t(CONTACT_PAGE_KEYS.hero.eyebrow)}
        title={t(CONTACT_PAGE_KEYS.hero.title)}
        lead={t(CONTACT_PAGE_KEYS.hero.lead)}
        image={{ ...PLACEHOLDER_ASSETS.hero, alt: t(CONTACT_PAGE_KEYS.hero.imageAlt) }}
      />

      <ContactSection
        label={t(CONTACT_PAGE_KEYS.sectionLabel)}
        asideTitle={t(CONTACT_PAGE_KEYS.aside.title)}
        reassuranceTitle={t(CONTACT_PAGE_KEYS.aside.reassuranceTitle)}
        reassurance={Array.isArray(reassurance) ? reassurance : []}
      />

      <FeatureBanner
        tone="cream"
        spacing="md"
        illustration={null}
        eyebrow={t(CONTACT_PAGE_KEYS.faqBanner.eyebrow)}
        title={t(CONTACT_PAGE_KEYS.faqBanner.title)}
        cta={{ label: t(CONTACT_PAGE_KEYS.faqBanner.button), to: ctaHref('faq') }}
      />
    </>
  );
}
