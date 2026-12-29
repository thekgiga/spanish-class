/**
 * EliteGuideHubPage — /elite-guide (plan §4.4).
 * Composes ONLY from the @/components/elite barrel + configs + i18n.
 * Order: Hero → "Sve počinje idejom." → Pathways → Q&A (grouped by theme)
 * → Priče i iskustva (#price-i-iskustva, featured story first) → banner.
 */
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { SEOMeta } from '@/components/shared/SEOMeta';
import { GUIDE_ARTICLES } from '@/content/elite-guide';
import {
  ArticleGrid,
  Container,
  ELITE_NAMESPACES,
  FeatureBanner,
  GUIDE_KEYS,
  GUIDE_PATHWAYS,
  GUIDE_QA_THEMES,
  GUIDE_STORIES_ANCHOR,
  GUIDE_THEMES,
  HeroSplit,
  IntroStatement,
  PLACEHOLDER_ASSETS,
  PathwayCards,
  Section,
  SectionHeader,
  ctaHref,
  useGuideArticleCards,
} from '@/components/elite';

const ORDERED = [...GUIDE_ARTICLES].sort((a, b) => a.order - b.order);
const FEATURED = ORDERED.filter((a) => a.featured).map((a) => a.slug);

export function EliteGuideHubPage() {
  const { t } = useTranslation(ELITE_NAMESPACES);
  const qaId = useId();
  const storiesId = useId();
  const cards = useGuideArticleCards(ORDERED, { featured: FEATURED, withTag: false });
  const byTheme = (theme: string) =>
    cards.filter((c) => ORDERED.find((a) => a.slug === c.id)?.theme === theme);
  const stories = byTheme('stories').sort((a, b) => Number(b.variant === 'featured') - Number(a.variant === 'featured'));

  return (
    <>
      <SEOMeta title={t(GUIDE_KEYS.seoTitle)} description={t(GUIDE_KEYS.seoDescription)} canonical={ctaHref('guide')} type="website" />

      <HeroSplit
        size="compact"
        eyebrow={t(GUIDE_KEYS.heroEyebrow)}
        title={t(GUIDE_KEYS.heroTitle)}
        lead={t(GUIDE_KEYS.heroLead)}
        image={{ ...PLACEHOLDER_ASSETS.hero, alt: t(GUIDE_KEYS.heroImageAlt) }}
      />

      <IntroStatement
        title={t(GUIDE_KEYS.ideaTitle)}
        body={t(GUIDE_KEYS.ideaBody)}
        cta={{ label: t(GUIDE_KEYS.ideaButton), to: ctaHref('whyUs') }}
      />

      <PathwayCards
        title={t(GUIDE_KEYS.pathsHeading)}
        items={GUIDE_PATHWAYS.map((p) => ({
          id: p.id,
          icon: p.icon,
          title: t(p.titleKey),
          description: t(p.descriptionKey),
          to: p.to,
        }))}
      />

      <Section tone="white" aria-labelledby={qaId}>
        <Container className="flex flex-col gap-16 lg:gap-20">
          <SectionHeader eyebrow={t(GUIDE_KEYS.heroEyebrow)} title={t(GUIDE_KEYS.qaTitle)} titleId={qaId} />
          {GUIDE_QA_THEMES.map((theme) => {
            const cfg = GUIDE_THEMES[theme];
            const items = byTheme(theme);
            return items.length ? (
              <ArticleGrid
                key={theme}
                id={cfg.anchor}
                icon={cfg.icon}
                title={t(cfg.labelKey)}
                description={t(cfg.descriptionKey)}
                articles={items}
              />
            ) : null;
          })}
        </Container>
      </Section>

      <Section tone="cream" id={GUIDE_STORIES_ANCHOR} aria-labelledby={storiesId}>
        <Container className="flex flex-col gap-10 lg:gap-12">
          <SectionHeader title={t(GUIDE_KEYS.storiesTitle)} lead={t(GUIDE_KEYS.storiesLead)} titleId={storiesId} />
          <ArticleGrid articles={stories} />
        </Container>
      </Section>

      <FeatureBanner
        eyebrow={t('home:ee.banner.eyebrow')}
        title={t('home:ee.banner.title')}
        body={t('home:ee.banner.body')}
        cta={{ label: t('home:ee.banner.button'), to: ctaHref('firstHand') }}
      />
    </>
  );
}
