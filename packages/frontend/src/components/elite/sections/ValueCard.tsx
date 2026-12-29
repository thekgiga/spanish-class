import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { eeCn } from '../primitives/eeCn';
import { Card } from '../primitives/Card';
import { Icon } from '../primitives/Icon';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';
import { Divider } from '../primitives/Divider';

export interface ValueCardProps {
  icon?: LucideIcon;
  /** small serif ordinal shown top-right ("01") */
  numeral?: string;
  title: ReactNode;
  text: ReactNode;
  level?: 3 | 4;
  className?: string;
}

/** Icon + short champagne rule + serif title + muted body — "Zašto Elite Education?" values. */
export function ValueCard({ icon, numeral, title, text, level = 3, className }: ValueCardProps) {
  return (
    <Card as="article" padding="lg" className={eeCn('flex h-full flex-col', className)}>
      <div className="flex items-start justify-between gap-4">
        {icon ? <Icon icon={icon} size={36} /> : <span />}
        {numeral ? (
          <Text as="span" variant="small" tone="muted" aria-hidden="true" className="tabular-nums">
            {numeral}
          </Text>
        ) : null}
      </div>
      <Divider tone="gold" length="sm" className="mt-6" />
      <Heading level={level} variant="title" className="mt-5">
        {title}
      </Heading>
      <Text tone="muted" className="mt-3">
        {text}
      </Text>
    </Card>
  );
}
