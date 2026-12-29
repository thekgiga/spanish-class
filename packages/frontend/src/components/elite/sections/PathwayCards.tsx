import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, type LucideIcon } from 'lucide-react';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { SectionHeader } from '../primitives/SectionHeader';
import { Card } from '../primitives/Card';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';
import { Icon } from '../primitives/Icon';

export interface PathwayItem {
  id: string;
  icon: LucideIcon;
  title: ReactNode;
  description: ReactNode;
  /** route or same-page anchor ('/elite-guide#guide-study') */
  to: string;
}

export interface PathwayCardsProps {
  title: ReactNode;
  eyebrow?: ReactNode;
  lead?: ReactNode;
  /** render from GUIDE_PATHWAYS (config/guide.config.ts) */
  items: PathwayItem[];
  tone?: SectionProps['tone'];
  spacing?: SectionProps['spacing'];
  id?: string;
  className?: string;
}

/**
 * "Odakle biste želeli da počnete?" — persona entry cards (icon medallion,
 * first-person title, one-line scope, arrow). 1 → 3 columns. Each card is a
 * single stretched link.
 */
export function PathwayCards({
  title,
  eyebrow,
  lead,
  items,
  tone = 'cream',
  spacing = 'md',
  id,
  className,
}: PathwayCardsProps) {
  const titleId = useId();
  return (
    <Section tone={tone} spacing={spacing} id={id} aria-labelledby={titleId} className={className}>
      <Container>
        <SectionHeader eyebrow={eyebrow} title={title} lead={lead} titleId={titleId} />
        <ul role="list" className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:mt-12">
          {items.map((item) => (
            <li key={item.id} className="flex">
              <Card as="article" interactive surface="white" padding="md" className="group/card flex w-full flex-col">
                <span
                  aria-hidden="true"
                  className="flex h-14 w-14 items-center justify-center rounded-ee-pill border border-ee-champagne bg-ee-bordo-tint"
                >
                  <Icon icon={item.icon} size={28} />
                </span>
                <Heading level={3} variant="subtitle" className="mt-6 font-semibold">
                  <Link
                    to={item.to}
                    className="no-underline transition-colors duration-200 ease-ee after:absolute after:inset-0 after:rounded-ee-lg group-hover/card:text-ee-bordo motion-reduce:transition-none"
                  >
                    {item.title}
                  </Link>
                </Heading>
                <Text variant="compact" tone="muted" className="mt-2">
                  {item.description}
                </Text>
                <span aria-hidden="true" className="mt-auto flex pt-5 text-ee-bordo">
                  <ArrowRight
                    size={20}
                    strokeWidth={1.75}
                    className="shrink-0 transition-transform duration-200 ease-ee group-hover/card:translate-x-ee-nudge motion-reduce:transition-none motion-reduce:group-hover/card:translate-x-0"
                  />
                </span>
              </Card>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
