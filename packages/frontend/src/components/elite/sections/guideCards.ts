import { useTranslation } from 'react-i18next';
import type { GuideArticleMeta } from '@/content/elite-guide';
import { useReadingMinutes } from '@/content/elite-guide/loader';
import { articleHref } from '../config/ctas';
import { GUIDE_KEYS, GUIDE_THEMES } from '../config/guide.config';
import type { ArticleGridItem } from './ArticleGrid';

export interface GuideCardOptions {
  /** slugs rendered with the featured variant */
  featured?: readonly string[];
  /** hide the theme tag (e.g. inside a section that is already one theme) */
  withTag?: boolean;
}

/**
 * GUIDE_ARTICLES → ArticleGrid items (translated title/excerpt, theme tag,
 * reading time = editorial `readingMinutes` ?? lazy word-count estimate).
 * Shared by the hub, article "related" grid and the not-found suggestions.
 */
export function useGuideArticleCards(
  articles: readonly GuideArticleMeta[],
  { featured = [], withTag = true }: GuideCardOptions = {},
): ArticleGridItem[] {
  const { t } = useTranslation(['elite-guide', 'common']);
  const minutes = useReadingMinutes(articles);
  return articles.map((a) => {
    const theme = GUIDE_THEMES[a.theme];
    const m = minutes[a.slug];
    return {
      id: a.slug,
      to: articleHref(a.slug),
      title: t(`elite-guide:${a.titleKey}`),
      excerpt: t(`elite-guide:${a.excerptKey}`),
      tag: withTag ? t(theme.labelKey) : undefined,
      tagIcon: withTag ? theme.icon : undefined,
      readingTime: m !== undefined ? { minutes: m, label: t(GUIDE_KEYS.readingTime, { count: m }) } : undefined,
      linkLabel: t(GUIDE_KEYS.readArticle),
      variant: featured.includes(a.slug) ? 'featured' : 'default',
    };
  });
}
