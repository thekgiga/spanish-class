import { useId, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { eeCn } from '../primitives/eeCn';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';
import { Icon } from '../primitives/Icon';
import { ArticleCard, type ArticleCardProps } from './ArticleCard';

export interface ArticleGridItem extends ArticleCardProps {
  /** React key (article slug) */
  id: string;
}

export interface ArticleGridProps {
  articles: ArticleGridItem[];
  /** group heading (e.g. theme label) — omit for a bare grid */
  title?: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  /** heading level of the group title (default 3); cards get level + 1 */
  level?: 2 | 3;
  /** max columns at ≥1024 (default 3) */
  columns?: 2 | 3;
  /** compact cards (related articles / suggestions) */
  compact?: boolean;
  id?: string;
  className?: string;
}

const colClass = { 2: 'md:grid-cols-2', 3: 'md:grid-cols-2 lg:grid-cols-3' } as const;

/**
 * A titled group of ArticleCards (1 → 2 → 3 columns). Featured items span the
 * full row. Not a full-bleed band: place one or more inside a <Section>.
 */
export function ArticleGrid({
  articles,
  title,
  description,
  icon,
  level = 3,
  columns = 3,
  compact = false,
  id,
  className,
}: ArticleGridProps) {
  const titleId = useId();
  const cardLevel = (level + 1) as 3 | 4;
  return (
    <div id={id} role={title ? 'group' : undefined} aria-labelledby={title ? titleId : undefined} className={className}>
      {title ? (
        <header className="mb-8 flex items-start gap-4">
          {icon ? <Icon icon={icon} size={28} className="mt-1 shrink-0" /> : null}
          <div className="flex flex-col gap-2">
            <Heading id={titleId} level={level} variant={level === 2 ? 'display-lg' : 'display-md'}>
              {title}
            </Heading>
            {description ? (
              <Text tone="muted" className="max-w-3xl">
                {description}
              </Text>
            ) : null}
          </div>
        </header>
      ) : null}
      <ul role="list" className={eeCn('grid grid-cols-1 gap-6', colClass[columns])}>
        {articles.map(({ id: key, ...card }) => (
          <li key={key} className={eeCn('flex', card.variant === 'featured' && 'col-span-full')}>
            <ArticleCard
              {...card}
              level={card.level ?? cardLevel}
              variant={compact && card.variant !== 'featured' ? 'compact' : card.variant}
              className={eeCn('w-full', card.className)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
