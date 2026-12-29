import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowDown } from 'lucide-react';
import { eeCn } from '../primitives/eeCn';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { Icon } from '../primitives/Icon';

export interface AnchorNavItem {
  id: string;
  label: ReactNode;
  /** same-page anchor, e.g. "#kampovi" */
  href: string;
  icon?: LucideIcon;
  numeral?: string;
}

export interface AnchorNavProps {
  items: readonly AnchorNavItem[];
  /** accessible name of the <nav> (translated) */
  ariaLabel: string;
  tone?: SectionProps['tone'];
  spacing?: SectionProps['spacing'];
  className?: string;
}

/**
 * "On this page" jump row: one tile per section (numeral · icon · label · ↓).
 * 1 col → 2 (sm) → N (lg). Plain hash links; PublicLayout handles the scroll offset.
 */
export function AnchorNav({ items, ariaLabel, tone = 'white', spacing = 'sm', className }: AnchorNavProps) {
  return (
    <Section as="nav" tone={tone} spacing={spacing} aria-label={ariaLabel} className={className}>
      <Container>
        <ul className={eeCn('grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-4', items.length === 4 && 'lg:grid-cols-4', items.length === 3 && 'lg:grid-cols-3')}>
          {items.map((item) => (
            <li key={item.id} className="flex">
              <a
                href={item.href}
                className="group flex min-h-11 w-full items-center gap-3 rounded-ee-md border border-ee-line bg-ee-cream px-4 py-3 transition-colors duration-200 ease-ee hover:border-ee-bordo/40 hover:bg-ee-bordo-tint"
              >
                {item.numeral ? (
                  <span aria-hidden="true" className="font-ee-serif text-ee-subtitle tabular-nums text-ee-bordo">
                    {item.numeral}
                  </span>
                ) : null}
                {item.icon ? <Icon icon={item.icon} size={22} /> : null}
                <span className="min-w-0 flex-1 font-ee-serif text-ee-menu text-ee-ink">{item.label}</span>
                <ArrowDown
                  aria-hidden="true"
                  size={18}
                  strokeWidth={1.5}
                  className="shrink-0 text-ee-bordo transition-transform duration-200 ease-ee group-hover:translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
                />
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
