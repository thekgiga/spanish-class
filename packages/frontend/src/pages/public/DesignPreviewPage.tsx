/**
 * DesignPreviewPage — DEV-ONLY catalog (route /design-preview, registered only
 * when import.meta.env.DEV). Renders every Elite section with real copy, plus
 * the variants inner pages will use, for sign-off (plan §0.1 Q1, §13.6).
 * Composes only from the @/components/elite barrel — no styling here.
 */
import { useTranslation } from 'react-i18next';
import { CalendarDays } from 'lucide-react';
import {
  AboutTeaser,
  COLLABORATION_ANCHOR,
  ELITE_NAMESPACES,
  FAQ_SECTION_KEYS,
  FaqAccordion,
  FeatureBanner,
  HeroSplit,
  IntroStatement,
  PLACEHOLDER_ASSETS,
  PROCESS_SECTION_KEYS,
  PortraitPlaceholder,
  ProcessSteps,
  SERVICES_PAGE_KEYS,
  ServiceCardGrid,
  TransEm,
  VALUES_SECTION_KEYS,
  ValueGrid,
  ctaHref,
} from '@/components/elite';

export function DesignPreviewPage() {
  const { t } = useTranslation(ELITE_NAMESPACES);
  const hero = SERVICES_PAGE_KEYS.hero;

  return (
    <div data-preview="elite-sections">
      {/* 1 · HeroSplit size="home" (homepage) */}
      <HeroSplit
        titleLine1={t('home:ee.hero.titleLine1')}
        titleLine2={t('home:ee.hero.titleLine2')}
        lead={t('home:ee.hero.lead')}
        primaryCta={{ label: t('home:ee.hero.ctaPrimary'), to: ctaHref('consultation'), icon: CalendarDays }}
        secondaryCta={{ label: t('home:ee.hero.ctaSecondary'), to: ctaHref('services') }}
        image={{ ...PLACEHOLDER_ASSETS.hero, alt: t('home:ee.hero.imageAlt') }}
      />

      {/* 2 · ServiceCardGrid (mock spacing, with checklists) */}
      <ServiceCardGrid
        spacing="mock"
        eyebrow={t('home:ee.services.eyebrow')}
        title={<TransEm i18nKey="home:ee.services.title" />}
      />

      {/* 3 · IntroStatement (white) */}
      <IntroStatement
        title={t('home:ee.intro.title')}
        body={t('home:ee.intro.body')}
        cta={{ label: t('home:ee.intro.button'), to: ctaHref('about') }}
      />

      {/* 4 · FeatureBanner tone="bordo" (homepage) */}
      <FeatureBanner
        eyebrow={t('home:ee.banner.eyebrow')}
        title={t('home:ee.banner.title')}
        body={t('home:ee.banner.body')}
        cta={{ label: t('home:ee.banner.button'), to: ctaHref('firstHand') }}
      />

      {/* 5 · ValueGrid */}
      <ValueGrid eyebrow={t(VALUES_SECTION_KEYS.eyebrow)} title={<TransEm i18nKey={VALUES_SECTION_KEYS.title} />} />

      {/* 6 · ProcessSteps (homepage, with CTA) */}
      <ProcessSteps
        title={<TransEm i18nKey={PROCESS_SECTION_KEYS.title} />}
        cta={{ label: t(PROCESS_SECTION_KEYS.button), to: ctaHref(PROCESS_SECTION_KEYS.buttonTarget) }}
      />

      {/* 7 · FaqAccordion (first item open) */}
      <FaqAccordion title={t(FAQ_SECTION_KEYS.title)} defaultOpen="unedasiss" />

      {/* 8 · AboutTeaser with portrait placeholder */}
      <AboutTeaser
        eyebrow={t('home:ee.aboutTeaser.eyebrow')}
        quote={t('home:ee.aboutTeaser.quote')}
        link={{ label: t('home:ee.aboutTeaser.link'), to: ctaHref('about') }}
        portrait={<PortraitPlaceholder />}
      />

      {/* ── Variants for inner pages ─────────────────────────────────────── */}

      {/* HeroSplit size="compact" + single title + eyebrow (Usluge hero) */}
      <HeroSplit
        size="compact"
        eyebrow={t(hero.eyebrow)}
        title={t(hero.title)}
        lead={t(hero.lead)}
        primaryCta={{ label: t(hero.ctaPrimary), to: ctaHref('consultation'), icon: CalendarDays }}
        image={{ ...PLACEHOLDER_ASSETS.hero, alt: t(hero.imageAlt) }}
      />

      {/* ServiceCardGrid without checklists, white */}
      <ServiceCardGrid tone="white" withChecklist={false} title={<TransEm i18nKey="home:ee.services.title" />} />

      {/* FeatureBanner tone="cream" (article footers) */}
      <FeatureBanner
        tone="cream"
        spacing="md"
        eyebrow={t('home:ee.banner.eyebrow')}
        title={t('home:ee.banner.title')}
        body={t('home:ee.banner.body')}
        cta={{ label: t('home:ee.banner.button'), to: ctaHref('firstHand') }}
      />

      {/* ValueGrid without numerals, white (O nama) */}
      <ValueGrid tone="white" withNumerals={false} title={<TransEm i18nKey={VALUES_SECTION_KEYS.title} />} />

      {/* ProcessSteps as on /about#saradnja: eyebrow, no CTA, cream */}
      <ProcessSteps
        id={COLLABORATION_ANCHOR}
        tone="cream"
        eyebrow={t(PROCESS_SECTION_KEYS.aboutEyebrow)}
        title={<TransEm i18nKey={PROCESS_SECTION_KEYS.title} />}
      />

      {/* FaqAccordion without article links, white */}
      <FaqAccordion tone="white" withArticleLinks={false} title={t(FAQ_SECTION_KEYS.title)} />

      {/* AboutTeaser without portrait (centered), cream */}
      <AboutTeaser
        tone="cream"
        eyebrow={t('home:ee.aboutTeaser.eyebrow')}
        quote={t('home:ee.aboutTeaser.quote')}
        link={{ label: t('home:ee.aboutTeaser.link'), to: ctaHref('about') }}
      />
    </div>
  );
}
