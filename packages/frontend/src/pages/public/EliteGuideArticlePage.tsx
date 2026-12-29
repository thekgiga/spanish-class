/**
 * EliteGuideArticlePage — /elite-guide/:slug (plan §3.4 ArticleLayout, §4.4).
 * Composes ONLY from the @/components/elite barrel + configs + i18n. The body
 * is a lazily loaded Markdown file (sr fallback for en/es); unknown slugs get
 * a not-found state in the same design.
 */
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { SEOMeta } from '@/components/shared/SEOMeta';
import { GUIDE_ARTICLES, type GuideArticleMeta } from '@/content/elite-guide';
import { estimateReadingMinutes, isBodyFallback, resolveBodyLocale, useArticleBody } from '@/content/elite-guide/loader';
import {
  ArticleAsideCta,
  ArticleGrid,
  ArticleLayout,
  Container,
  ELITE_NAMESPACES,
  GUIDE_CTA_SERVICE,
  GUIDE_KEYS,
  GUIDE_THEMES,
  HeroSplit,
  MarkdownProse,
  PLACEHOLDER_ASSETS,
  ProseSkeleton,
  SERVICES,
  Section,
  Text,
  articleHref,
  ctaHref,
  useGuideArticleCards,
} from '@/components/elite';

const BY_ORDER = [...GUIDE_ARTICLES].sort((a, b) => a.order - b.order);

function relatedOf(article: GuideArticleMeta | undefined): GuideArticleMeta[] {
  if (!article) return BY_ORDER.slice(0, 3);
  const listed = article.related
    .map((slug) => GUIDE_ARTICLES.find((a) => a.slug === slug))
    .filter((a): a is GuideArticleMeta => Boolean(a));
  if (listed.length) return listed.slice(0, 3);
  // no curated links: same theme first, then the earliest articles
  return [...BY_ORDER.filter((a) => a.theme === article.theme), ...BY_ORDER]
    .filter((a, i, all) => a.slug !== article.slug && all.indexOf(a) === i)
    .slice(0, 3);
}

function NotFound() {
  const { t } = useTranslation(ELITE_NAMESPACES);
  const suggestions = useGuideArticleCards(BY_ORDER.slice(0, 3));
  return (
    <>
      <SEOMeta title={t(GUIDE_KEYS.seoTitle)} description={t(GUIDE_KEYS.seoDescription)} noindex />
      <HeroSplit
        size="compact"
        eyebrow={t(GUIDE_KEYS.heroEyebrow)}
        title={t(GUIDE_KEYS.notFoundTitle)}
        lead={t(GUIDE_KEYS.notFoundLead)}
        primaryCta={{ label: t(GUIDE_KEYS.backToGuide), to: ctaHref('guide') }}
        image={{ ...PLACEHOLDER_ASSETS.hero, alt: t(GUIDE_KEYS.heroImageAlt) }}
      />
      <Section tone="cream">
        <Container>
          <ArticleGrid title={t(GUIDE_KEYS.notFoundSuggestions)} level={2} articles={suggestions} compact />
        </Container>
      </Section>
    </>
  );
}

export function EliteGuideArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, i18n } = useTranslation(ELITE_NAMESPACES);
  const article = GUIDE_ARTICLES.find((a) => a.slug === slug);
  const body = useArticleBody(article, i18n.language);
  const related = useGuideArticleCards(relatedOf(article));

  if (!article) return <NotFound />;

  const title = t(`elite-guide:${article.titleKey}`);
  const excerpt = t(`elite-guide:${article.excerptKey}`);
  const theme = GUIDE_THEMES[article.theme];
  const service = SERVICES.find((s) => s.id === GUIDE_CTA_SERVICE[article.ctaTarget]);
  const minutes = article.readingMinutes ?? (body.body ? estimateReadingMinutes(body.body) : undefined);

  return (
    <>
      <SEOMeta
        title={t(GUIDE_KEYS.articleSeoTitle, { title })}
        description={t(GUIDE_KEYS.articleSeoDescription, { excerpt })}
        canonical={articleHref(article.slug)}
        type="article"
      />
      <ArticleLayout
        breadcrumbLabel={t(GUIDE_KEYS.breadcrumbGuide)}
        breadcrumbs={[
          { label: t(GUIDE_KEYS.breadcrumbHome), to: ctaHref('home') },
          { label: t(GUIDE_KEYS.breadcrumbGuide), to: ctaHref('guide') },
          { label: title },
        ]}
        eyebrow={t(theme.labelKey)}
        title={title}
        lead={excerpt}
        readingTime={minutes !== undefined ? { minutes, label: t(GUIDE_KEYS.readingTime, { count: minutes }) } : undefined}
        notice={isBodyFallback(article, i18n.language) ? t(GUIDE_KEYS.fallbackNote) : undefined}
        aside={
          service ? (
            <ArticleAsideCta
              eyebrow={t(GUIDE_KEYS.asideEyebrow)}
              icon={service.icon}
              title={t(service.i18n.navLabel)}
              body={t(service.i18n.page.tagline)}
              link={{ label: t(GUIDE_KEYS.asideLink), to: service.to }}
              cta={{ label: t(GUIDE_KEYS.asideCta), to: ctaHref('consultation'), icon: CalendarDays }}
            />
          ) : undefined
        }
        related={{ title: t(GUIDE_KEYS.related), articles: related }}
        cta={{
          eyebrow: t(GUIDE_KEYS.heroEyebrow),
          title: t(GUIDE_KEYS.ctaTitle),
          body: t(GUIDE_KEYS.ctaBody),
          cta: { label: t(GUIDE_KEYS.ctaButton), to: ctaHref('consultation') },
        }}
      >
        {body.status === 'ready' ? (
          <MarkdownProse source={body.body} lang={resolveBodyLocale(article, i18n.language)} />
        ) : body.status === 'loading' ? (
          <ProseSkeleton label={t('elite-guide:hub.articles_loading')} />
        ) : (
          <Text tone="muted">{t(GUIDE_KEYS.notFoundTitle)}</Text>
        )}
      </ArticleLayout>
    </>
  );
}
