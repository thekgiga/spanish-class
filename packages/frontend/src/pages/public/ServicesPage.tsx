/**
 * ServicesPage — Elite Education "Usluge" (/services, plan §4.3).
 * Composes ONLY from the @/components/elite barrel + configs + i18n (services:ee.*).
 * Hero → jump row → 4× ServiceDetail (from SERVICES, alternating) → consultation banner.
 * Anchors (#studije, #spanski, #kampovi, #konsultacije) come from SERVICES[].anchor.
 */
import { useTranslation } from 'react-i18next';
import { CalendarDays } from 'lucide-react';
import { SEOMeta } from '@/components/shared/SEOMeta';
import {
  AnchorNav,
  ELITE_NAMESPACES,
  FeatureBanner,
  HeroSplit,
  PLACEHOLDER_ASSETS,
  SERVICES,
  SERVICES_PAGE_KEYS,
  ServiceDetail,
  ctaHref,
  consultationHref,
} from '@/components/elite';

export function ServicesPage() {
  const { t } = useTranslation(ELITE_NAMESPACES);
  const list = (key: string) => t(key, { returnObjects: true }) as string[];

  return (
    <>
      <SEOMeta
        title={t(SERVICES_PAGE_KEYS.seo.title)}
        description={t(SERVICES_PAGE_KEYS.seo.description)}
        canonical="/services"
        type="website"
      />

      <HeroSplit
        size="compact"
        eyebrow={t(SERVICES_PAGE_KEYS.hero.eyebrow)}
        title={t(SERVICES_PAGE_KEYS.hero.title)}
        lead={t(SERVICES_PAGE_KEYS.hero.lead)}
        primaryCta={{ label: t(SERVICES_PAGE_KEYS.hero.ctaPrimary), to: ctaHref('consultation'), icon: CalendarDays }}
        image={{ ...PLACEHOLDER_ASSETS.hero, alt: t(SERVICES_PAGE_KEYS.hero.imageAlt) }}
      />

      <AnchorNav
        ariaLabel={t('services:ee.index.ariaLabel')}
        items={SERVICES.map((s) => ({
          id: s.id,
          href: `#${s.anchor}`,
          numeral: s.numeral,
          label: t(s.i18n.navLabel),
        }))}
      />

      {SERVICES.map((s, i) => (
        <ServiceDetail
          key={s.id}
          id={s.anchor}
          numeral={s.numeral}
          icon={s.icon}
          title={t(s.i18n.page.title)}
          tagline={t(s.i18n.page.tagline)}
          intro={list(s.i18n.page.intro)}
          bullets={list(s.i18n.page.bullets)}
          closing={t(s.i18n.page.closing)}
          cta={{ label: t(s.i18n.page.cta), to: s.ctaTarget === 'consultation' ? consultationHref(s.id) : ctaHref(s.ctaTarget) }}
          reverse={i % 2 === 1}
          tone={i % 2 === 0 ? 'cream' : 'white'}
        />
      ))}

      <FeatureBanner
        tone="cream"
        spacing="md"
        eyebrow={t('services:ee.banner.eyebrow')}
        title={t('services:ee.banner.title')}
        body={t('services:ee.banner.body')}
        cta={{ label: t('services:ee.banner.cta'), to: ctaHref('consultation') }}
      />
    </>
  );
}
