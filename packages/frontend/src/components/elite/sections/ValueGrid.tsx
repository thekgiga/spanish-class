import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { SectionHeader } from '../primitives/SectionHeader';
import { ValueCard } from './ValueCard';
import { VALUES, type ValueConfig } from '../config/values.config';
import { ELITE_NAMESPACES } from '../config/ctas';

export interface ValueGridProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** default VALUES (4) */
  items?: readonly ValueConfig[];
  /** show "01"… on each card. Default true */
  withNumerals?: boolean;
  tone?: SectionProps['tone'];
  spacing?: SectionProps['spacing'];
  id?: string;
  className?: string;
}

/** 4-up value cards (2×2 on tablet, stacked on mobile), rendered from values.config. */
export function ValueGrid({
  eyebrow,
  title,
  lead,
  items = VALUES,
  withNumerals = true,
  tone = 'cream',
  spacing = 'md',
  id,
  className,
}: ValueGridProps) {
  const { t } = useTranslation(ELITE_NAMESPACES);
  const titleId = useId();
  return (
    <Section tone={tone} spacing={spacing} id={id} aria-labelledby={titleId} className={className}>
      <Container>
        <SectionHeader eyebrow={eyebrow} title={title} lead={lead} titleId={titleId} />
        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-12 lg:gap-8 xl:grid-cols-4">
          {items.map((value) => (
            <li key={value.id}>
              <ValueCard
                icon={value.icon}
                numeral={withNumerals ? value.numeral : undefined}
                title={t(value.i18n.title)}
                text={t(value.i18n.text)}
              />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
