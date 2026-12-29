import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, type LucideIcon } from 'lucide-react';
import { eeCn } from '../primitives/eeCn';
import { Card, type CardSurface } from '../primitives/Card';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';
import { Icon } from '../primitives/Icon';
import { ReadingTime } from '../primitives/ReadingTime';
import { Divider } from '../primitives/Divider';

export type ArticleCardVariant = 'default' | 'featured' | 'compact';

export interface ArticleCardProps {
  title: ReactNode;
  excerpt?: ReactNode;
  /** article route (articleHref(slug)) */
  to: string;
  /** theme / rubric tag shown above the title */
  tag?: ReactNode;
  tagIcon?: LucideIcon;
  /** omitted while unknown */
  readingTime?: { minutes: number; label: string };
  /** visual call to action, e.g. "Pročitajte članak" (the title is the accessible link) */
  linkLabel: ReactNode;
  /** default = grid card · featured = wide two-column card · compact = related/suggestions */
  variant?: ArticleCardVariant;
  /** heading level of the title (default 3) */
  level?: 2 | 3 | 4;
  surface?: CardSurface;
  className?: string;
}

function Meta({ tag, tagIcon, readingTime }: Pick<ArticleCardProps, 'tag' | 'tagIcon' | 'readingTime'>) {
  if (!tag && !readingTime) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      {tag ? (
        <span className="inline-flex items-center gap-2 font-ee-sans text-ee-small font-semibold uppercase tracking-widest text-ee-bordo">
          {tagIcon ? <Icon icon={tagIcon} size={18} /> : null}
          {tag}
        </span>
      ) : null}
      {readingTime ? <ReadingTime minutes={readingTime.minutes} label={readingTime.label} /> : null}
    </div>
  );
}

function CardCta({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center gap-2 font-ee-sans text-ee-button font-semibold text-ee-bordo transition-colors duration-200 ease-ee group-hover/card:text-ee-bordo-deep motion-reduce:transition-none"
    >
      {children}
      <ArrowRight
        size={18}
        strokeWidth={1.75}
        className="shrink-0 transition-transform duration-200 ease-ee group-hover/card:translate-x-ee-nudge motion-reduce:transition-none motion-reduce:group-hover/card:translate-x-0"
      />
    </span>
  );
}

/** Stretched title link: the whole card is one click target, one tab stop. */
function TitleLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="no-underline transition-colors duration-200 ease-ee after:absolute after:inset-0 after:rounded-ee-lg group-hover/card:text-ee-bordo motion-reduce:transition-none"
    >
      {children}
    </Link>
  );
}

/**
 * Elite Guide teaser: tag + reading time · serif title · excerpt · arrow CTA.
 * The title link is stretched over the card (hover lift via Card interactive).
 */
export function ArticleCard({
  title,
  excerpt,
  to,
  tag,
  tagIcon,
  readingTime,
  linkLabel,
  variant = 'default',
  level = 3,
  surface = 'white',
  className,
}: ArticleCardProps) {
  if (variant === 'featured') {
    return (
      <Card
        as="article"
        interactive
        surface={surface}
        padding="lg"
        className={eeCn('group/card flex h-full flex-col gap-6 lg:flex-row lg:items-stretch lg:gap-0', className)}
      >
        <div className="flex flex-col gap-5 lg:w-5/12 lg:pr-12">
          <Meta tag={tag} tagIcon={tagIcon} />
          <Heading level={level} variant="display-md">
            <TitleLink to={to}>{title}</TitleLink>
          </Heading>
        </div>
        <Divider className="lg:hidden" />
        <Divider orientation="vertical" length="full" tone="gold" className="hidden lg:block" />
        <div className="flex flex-1 flex-col gap-6 lg:pl-12">
          {excerpt ? (
            <Text variant="lead" tone="muted">
              {excerpt}
            </Text>
          ) : null}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-4">
            <CardCta>{linkLabel}</CardCta>
            {readingTime ? <ReadingTime minutes={readingTime.minutes} label={readingTime.label} /> : null}
          </div>
        </div>
      </Card>
    );
  }

  const compact = variant === 'compact';
  return (
    <Card
      as="article"
      interactive
      surface={surface}
      padding={compact ? 'sm' : 'md'}
      className={eeCn('group/card flex h-full flex-col', className)}
    >
      <Meta tag={tag} tagIcon={tagIcon} readingTime={readingTime} />
      <Heading
        level={level}
        variant={compact ? 'subtitle' : 'title'}
        className={eeCn((tag || readingTime) && 'mt-4', compact && 'font-semibold')}
      >
        <TitleLink to={to}>{title}</TitleLink>
      </Heading>
      {excerpt ? (
        <Text variant="compact" tone="muted" className={eeCn('mt-3', compact ? 'line-clamp-2' : 'line-clamp-4')}>
          {excerpt}
        </Text>
      ) : null}
      <div className="mt-auto pt-6">
        <CardCta>{linkLabel}</CardCta>
      </div>
    </Card>
  );
}
