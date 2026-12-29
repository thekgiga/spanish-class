/**
 * AboutPage — Elite Education "O nama" (/about, plan §4.2).
 * Composes ONLY from the @/components/elite barrel + configs + i18n (about:ee.*, home:ee.* for reused sections).
 * Hero (+ 2nd intro paragraph) → O osnivačici → values → #saradnja process → "Španija iz prve ruke" banner.
 */
import { useTranslation } from 'react-i18next';
import { SEOMeta } from '@/components/shared/SEOMeta';
import {
  COLLABORATION_ANCHOR,
  ELITE_NAMESPACES,
  FeatureBanner,
  FounderStory,
  HeroSplit,
  LeadStatement,
  PLACEHOLDER_ASSETS,
  PROCESS_SECTION_KEYS,
  PortraitPlaceholder,
  ProcessSteps,
  TransEm,
  VALUES_SECTION_KEYS,
  ValueGrid,
  ctaHref,
} from '@/components/elite';

export function AboutPage() {
  const { t } = useTranslation(ELITE_NAMESPACES);
  const list = (key: string) => t(key, { returnObjects: true }) as string[];
  const [heroLead, ...heroRest] = list('about:ee.hero.paragraphs');

  return (
    <>
      <SEOMeta title={t('about:ee.seo.title')} description={t('about:ee.seo.description')} canonical="/about" type="website" />

      <HeroSplit
        size="compact"
        eyebrow={t('about:ee.hero.eyebrow')}
        title={t('about:ee.hero.title')}
        lead={heroLead}
        image={{ ...PLACEHOLDER_ASSETS.hero, alt: t('about:ee.hero.imageAlt') }}
      />

      {heroRest.length ? <LeadStatement tone="cream" paragraphs={heroRest} /> : null}

      <FounderStory
        tone="white"
        eyebrow={t('about:ee.founder.eyebrow')}
        paragraphs={list('about:ee.founder.paragraphs')}
        portrait={<PortraitPlaceholder />}
      />

      <ValueGrid
        eyebrow={t(VALUES_SECTION_KEYS.eyebrow)}
        title={<TransEm i18nKey={VALUES_SECTION_KEYS.title} />}
      />

      <ProcessSteps
        id={COLLABORATION_ANCHOR}
        eyebrow={t(PROCESS_SECTION_KEYS.aboutEyebrow)}
        title={<TransEm i18nKey={PROCESS_SECTION_KEYS.title} />}
        cta={{ label: t('common:ee.nav.cta'), to: ctaHref('consultation') }}
      />

      <FeatureBanner
        tone="cream"
        spacing="md"
        eyebrow={t('home:ee.banner.eyebrow')}
        title={t('home:ee.banner.title')}
        body={t('home:ee.banner.body')}
        cta={{ label: t('home:ee.banner.button'), to: ctaHref('firstHand') }}
      />
    </>
  );
}
