import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Info, type LucideIcon } from 'lucide-react';
import { eeCn } from '../primitives/eeCn';
import { Section } from '../layout/Section';
import { Container } from '../layout/Container';
import { Breadcrumbs, type BreadcrumbItem } from '../primitives/Breadcrumbs';
import { Eyebrow } from '../primitives/Eyebrow';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';
import { Icon } from '../primitives/Icon';
import { ReadingTime } from '../primitives/ReadingTime';
import { Card } from '../primitives/Card';
import { Button } from '../primitives/Button';
import { ArrowLink } from '../primitives/ArrowLink';
import { Divider } from '../primitives/Divider';
import { ArticleGrid, type ArticleGridItem } from './ArticleGrid';
import { FeatureBanner, type FeatureBannerProps } from './FeatureBanner';

export interface ArticleAsideCtaProps {
  eyebrow?: ReactNode;
  icon?: LucideIcon;
  title: ReactNode;
  body?: ReactNode;
  link?: { label: ReactNode; to: string; ariaLabel?: string };
  cta?: { label: ReactNode; to: string; icon?: LucideIcon };
  className?: string;
}

/** Sticky aside card promoting the article's related service (+ consultation CTA). */
export function ArticleAsideCta({ eyebrow, icon, title, body, link, cta, className }: ArticleAsideCtaProps) {
  return (
    <Card as="aside" surface="white" padding="md" className={eeCn('flex flex-col', className)}>
      <div className="flex items-center justify-between gap-4">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        {icon ? <Icon icon={icon} size={28} /> : null}
      </div>
      <Divider tone="gold" length="rule" className="mt-4" />
      <Heading level={2} variant="subtitle" className="mt-4 font-semibold">
        {title}
      </Heading>
      {body ? (
        <Text variant="compact" tone="muted" className="mt-2">
          {body}
        </Text>
      ) : null}
      {link ? (
        <ArrowLink to={link.to} aria-label={link.ariaLabel} className="mt-5 self-start">
          {link.label}
        </ArrowLink>
      ) : null}
      {cta ? (
        <Button asChild variant="gold" shape="pill" size="md" leadingIcon={cta.icon} fullWidth className="mt-6">
          <Link to={cta.to}>{cta.label}</Link>
        </Button>
      ) : null}
    </Card>
  );
}

export interface ArticleLayoutProps {
  breadcrumbs: BreadcrumbItem[];
  /** translated aria-label of the breadcrumb nav */
  breadcrumbLabel: string;
  /** theme label */
  eyebrow?: ReactNode;
  title: ReactNode;
  /** excerpt shown as the lead */
  lead?: ReactNode;
  readingTime?: { minutes: number; label: string };
  /** small info note above the body (e.g. language fallback) */
  notice?: ReactNode;
  /** article body — <MarkdownProse> or <ProseSkeleton> */
  children: ReactNode;
  /** sticky side column (≥1024), below the body on smaller screens — usually <ArticleAsideCta> */
  aside?: ReactNode;
  related?: { title: ReactNode; articles: ArticleGridItem[] };
  /** closing CTA band (FeatureBanner, cream by default) */
  cta?: FeatureBannerProps;
  className?: string;
}

/**
 * Editorial article template: bordo header band (breadcrumb, eyebrow, h1, lead,
 * reading time) → cream reading column (~68ch) + sticky aside → related
 * articles (white) → FeatureBanner CTA.
 */
export function ArticleLayout({
  breadcrumbs,
  breadcrumbLabel,
  eyebrow,
  title,
  lead,
  readingTime,
  notice,
  children,
  aside,
  related,
  cta,
  className,
}: ArticleLayoutProps) {
  const titleId = useId();
  return (
    <article aria-labelledby={titleId} className={className}>
      <Section tone="bordo-deep" spacing="none" className="ee-band-glow overflow-hidden">
        <Container size="narrow" className="py-8 lg:pb-16 lg:pt-10">
          <Breadcrumbs items={breadcrumbs} ariaLabel={breadcrumbLabel} />
          <div className="mt-6 flex flex-col lg:mt-10">
            {eyebrow ? <Eyebrow tone="champagne">{eyebrow}</Eyebrow> : null}
            <Heading id={titleId} level={1} variant="display-xl" className="mt-4">
              {title}
            </Heading>
            {lead ? (
              <Text variant="lead" className="mt-5 max-w-3xl">
                {lead}
              </Text>
            ) : null}
            {readingTime ? (
              <div className="mt-6 flex items-center gap-4">
                <Divider tone="gold" length="rule" />
                <ReadingTime minutes={readingTime.minutes} label={readingTime.label} />
              </div>
            ) : null}
          </div>
        </Container>
      </Section>

      <Section tone="cream" spacing="md">
        <Container size="narrow" className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          <div className="min-w-0 max-w-ee-prose flex-1">
            {notice ? (
              <p
                role="note"
                className="mb-10 flex items-start gap-3 rounded-ee-md border border-ee-line bg-ee-white px-5 py-4 font-ee-sans text-ee-small text-ee-ink-muted"
              >
                <Info aria-hidden="true" size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-ee-bordo" />
                <span>{notice}</span>
              </p>
            ) : null}
            {children}
          </div>
          {aside ? <div className="w-full shrink-0 lg:sticky lg:top-ee-sticky lg:w-ee-aside">{aside}</div> : null}
        </Container>
      </Section>

      {related && related.articles.length ? (
        <Section tone="white" spacing="md">
          <Container>
            <ArticleGrid title={related.title} level={2} articles={related.articles} compact />
          </Container>
        </Section>
      ) : null}

      {cta ? <FeatureBanner tone="cream" spacing="md" {...cta} /> : null}
    </article>
  );
}
