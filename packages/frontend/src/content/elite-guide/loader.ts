/**
 * Elite Guide body loading. Bodies are Markdown files under
 * `src/content/elite-guide/<locale>/<slug>.md`, code-split per article (lazy
 * `?raw` glob, so the hub does not ship every body). `sr` always exists; other
 * locales fall back to `sr` until a translated body is added and listed in
 * `GuideArticleMeta.availableLocales`.
 */
import { useEffect, useState } from 'react';
import type { GuideArticleMeta } from './index';

const bodies = import.meta.glob('./*/*.md', { query: '?raw', import: 'default' }) as Record<
  string,
  () => Promise<string>
>;

export const GUIDE_SOURCE_LOCALE = 'sr';

/** Base language of an i18next code ("sr-Latn" → "sr"). */
export function baseLocale(lang: string | undefined): string {
  return (lang ?? GUIDE_SOURCE_LOCALE).split('-')[0].toLowerCase();
}

/** Which body locale is shown for `lang` (falls back to the source locale). */
export function resolveBodyLocale(article: GuideArticleMeta, lang: string | undefined): string {
  const base = baseLocale(lang);
  return article.availableLocales.includes(base) && bodies[`./${base}/${article.slug}.md`]
    ? base
    : GUIDE_SOURCE_LOCALE;
}

/** True when the visitor's language has no body yet (show the fallback note). */
export function isBodyFallback(article: GuideArticleMeta, lang: string | undefined): boolean {
  return resolveBodyLocale(article, lang) !== baseLocale(lang);
}

export async function loadArticleBody(slug: string, locale: string = GUIDE_SOURCE_LOCALE): Promise<string | null> {
  const loader = bodies[`./${locale}/${slug}.md`] ?? bodies[`./${GUIDE_SOURCE_LOCALE}/${slug}.md`];
  if (!loader) return null;
  return loader();
}

/** Word-count estimate (200 wpm), used only when the copy gives no reading time. */
export function estimateReadingMinutes(text: string): number {
  return Math.max(1, Math.round(text.trim().split(/\s+/).length / 200));
}

export type ArticleBodyState =
  | { status: 'loading'; body: null }
  | { status: 'ready'; body: string }
  | { status: 'missing'; body: null };

/** Loads one article body for the current language (with sr fallback). */
export function useArticleBody(article: GuideArticleMeta | undefined, lang: string | undefined): ArticleBodyState {
  const locale = article ? resolveBodyLocale(article, lang) : GUIDE_SOURCE_LOCALE;
  const slug = article?.slug;
  const [state, setState] = useState<ArticleBodyState>({ status: 'loading', body: null });

  useEffect(() => {
    if (!slug) {
      setState({ status: 'missing', body: null });
      return;
    }
    let alive = true;
    setState({ status: 'loading', body: null });
    loadArticleBody(slug, locale)
      .then((body) => {
        if (alive) setState(body ? { status: 'ready', body } : { status: 'missing', body: null });
      })
      .catch(() => {
        if (alive) setState({ status: 'missing', body: null });
      });
    return () => {
      alive = false;
    };
  }, [slug, locale]);

  return state;
}

/**
 * Reading minutes for a set of articles: the editorial `readingMinutes` when
 * present, otherwise a word-count estimate (bodies loaded lazily, only for the
 * articles that need one). Entries are `undefined` until known.
 */
export function useReadingMinutes(articles: readonly GuideArticleMeta[]): Record<string, number | undefined> {
  const [estimates, setEstimates] = useState<Record<string, number>>({});
  const missingKey = articles
    .filter((a) => a.readingMinutes === undefined)
    .map((a) => a.slug)
    .join(',');

  useEffect(() => {
    if (!missingKey) return;
    let alive = true;
    const slugs = missingKey.split(',');
    Promise.all(slugs.map(async (slug) => [slug, await loadArticleBody(slug)] as const)).then((pairs) => {
      if (!alive) return;
      const next: Record<string, number> = {};
      for (const [slug, body] of pairs) if (body) next[slug] = estimateReadingMinutes(body);
      setEstimates(next);
    });
    return () => {
      alive = false;
    };
  }, [missingKey]);

  const result: Record<string, number | undefined> = {};
  for (const a of articles) result[a.slug] = a.readingMinutes ?? estimates[a.slug];
  return result;
}
