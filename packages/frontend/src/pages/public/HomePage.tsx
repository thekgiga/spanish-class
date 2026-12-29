/**
 * HomePage — Elite Education public landing page (plan §4.1).
 * Composes ONLY from the @/components/elite barrel + configs + i18n (home:ee.*).
 * Section order: Hero → Services → Intro → Banner → Why → Process → FAQ → About teaser
 * (header/footer come from PublicLayout).
 */
import { useTranslation } from 'react-i18next';
import { CalendarDays } from 'lucide-react';
import { SEOMeta } from '@/components/shared/SEOMeta';
import {
  AboutTeaser,
  ELITE_NAMESPACES,
  FAQ_SECTION_KEYS,
  FaqAccordion,
  FeatureBanner,
  HeroSplit,
  IntroStatement,
  MEDIA_ASSETS,
  PROCESS_SECTION_KEYS,
  PortraitPlaceholder,
  ProcessSteps,
  ServiceCardGrid,
  TransEm,
  VALUES_SECTION_KEYS,
  ValueGrid,
  ctaHref,
} from '@/components/elite';

export function HomePage() {
  const { t } = useTranslation(ELITE_NAMESPACES);

  return (
    <>
      <SEOMeta title={t('home:ee.seo.title')} description={t('home:ee.seo.description')} canonical="/" type="website" />

      <HeroSplit
        titleLine1={t('home:ee.hero.titleLine1')}
        titleLine2={t('home:ee.hero.titleLine2')}
        lead={t('home:ee.hero.lead')}
        primaryCta={{ label: t('home:ee.hero.ctaPrimary'), to: ctaHref('consultation'), icon: CalendarDays }}
        secondaryCta={{ label: t('home:ee.hero.ctaSecondary'), to: ctaHref('services') }}
        image={{ ...MEDIA_ASSETS.heroMadrid, alt: t('home:ee.hero.imageAlt') }}
        imageLayout="split"
      />

      <ServiceCardGrid
        spacing="mock"
        eyebrow={t('home:ee.services.eyebrow')}
        title={<TransEm i18nKey="home:ee.services.title" />}
      />

      <IntroStatement
        title={t('home:ee.intro.title')}
        body={t('home:ee.intro.body')}
        cta={{ label: t('home:ee.intro.button'), to: ctaHref('about') }}
      />

      <FeatureBanner
        eyebrow={t('home:ee.banner.eyebrow')}
        title={t('home:ee.banner.title')}
        body={t('home:ee.banner.body')}
        cta={{ label: t('home:ee.banner.button'), to: ctaHref('firstHand') }}
      />

      <ValueGrid eyebrow={t(VALUES_SECTION_KEYS.eyebrow)} title={<TransEm i18nKey={VALUES_SECTION_KEYS.title} />} />

      <ProcessSteps
        title={<TransEm i18nKey={PROCESS_SECTION_KEYS.title} />}
        cta={{ label: t(PROCESS_SECTION_KEYS.button), to: ctaHref(PROCESS_SECTION_KEYS.buttonTarget) }}
      />

      <FaqAccordion title={t(FAQ_SECTION_KEYS.title)} />

      <AboutTeaser
        eyebrow={t('home:ee.aboutTeaser.eyebrow')}
        quote={t('home:ee.aboutTeaser.quote')}
        link={{ label: t('home:ee.aboutTeaser.link'), to: ctaHref('about') }}
        portrait={<PortraitPlaceholder />}
      />
    </>
  );
}
