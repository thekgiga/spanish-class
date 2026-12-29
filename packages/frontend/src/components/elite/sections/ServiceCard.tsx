import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { eeCn } from '../primitives/eeCn';
import { Card, type CardSurface } from '../primitives/Card';
import { Numeral } from '../primitives/Numeral';
import { Icon } from '../primitives/Icon';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';
import { CheckList } from '../primitives/CheckList';
import { ArrowLink } from '../primitives/ArrowLink';

export interface ServiceCardProps {
  numeral: string;
  icon: LucideIcon;
  title: ReactNode;
  tagline: ReactNode;
  body: ReactNode;
  checklist?: ReactNode[];
  link: { label: ReactNode; to: string; ariaLabel?: string };
  /** heading level of the card title (default 3, under the section h2) */
  level?: 3 | 4;
  /** card surface; default cream (mock: cards are canvas-colored, separated by hairline + shadow) */
  surface?: CardSurface;
  className?: string;
}

/**
 * Mock card: [numeral │] [icon → title → serif tagline … body → checklist → link].
 * Copy flows top-aligned; only checklist + link are pinned to the bottom (links align across a row).
 */
export function ServiceCard({
  numeral,
  icon,
  title,
  tagline,
  body,
  checklist,
  link,
  level = 3,
  surface = 'cream',
  className,
}: ServiceCardProps) {
  return (
    <Card
      as="article"
      interactive
      surface={surface}
      padding="none"
      className={eeCn('flex h-full flex-col gap-4 px-6 py-6 lg:flex-row lg:gap-7 lg:py-5 lg:pl-8 lg:pr-5', className)}
    >
      {/* < lg: numeral + icon share a header row so the copy gets the full card width */}
      <div className="flex items-center gap-5 lg:block">
        <Numeral value={numeral} withDivider decorative className="items-start self-start" />
        <Icon icon={icon} size={36} className="lg:hidden" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <Icon icon={icon} size={36} className="hidden lg:block" />
        <Heading level={level} variant="title" className="lg:mt-1">
          {title}
        </Heading>
        <Heading level={level === 3 ? 4 : 5} variant="subtitle" className="mt-2">
          {tagline}
        </Heading>
        <Text variant="compact" className="mt-5">
          {body}
        </Text>
        {/* only the checklist + link are pinned to the bottom, so links align across a row */}
        <div className="mt-auto flex flex-col pt-4">
          {checklist && checklist.length ? <CheckList items={checklist} size="small" className="gap-1" /> : null}
          <ArrowLink to={link.to} aria-label={link.ariaLabel} className="mt-5 self-start">
            {link.label}
          </ArrowLink>
        </div>
      </div>
    </Card>
  );
}
