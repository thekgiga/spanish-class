import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { eeCn } from '../primitives/eeCn';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { SectionHeader } from '../primitives/SectionHeader';
import { ServiceCard } from './ServiceCard';
import {
  HOME_SERVICES,
  SERVICE_CARD_LINK_ARIA_KEY,
  SERVICE_CARD_LINK_KEY,
  type ServiceConfig,
} from '../config/services.config';
import { ELITE_NAMESPACES } from '../config/ctas';

export interface ServiceCardGridProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** services with `i18n.card` keys; default HOME_SERVICES (01–03) */
  services?: readonly ServiceConfig[];
  /** show the 3-item checklists (PDF decision Q6). Default true */
  withChecklist?: boolean;
  tone?: SectionProps['tone'];
  /** `mock` = the tight rhythm under the home hero (≈28px top / 32px bottom) */
  spacing?: 'mock' | SectionProps['spacing'];
  id?: string;
  className?: string;
}

/** "NAŠE USLUGE" — section header + 3-up grid of ServiceCard, rendered from services.config. */
export function ServiceCardGrid({
  eyebrow,
  title,
  lead,
  services = HOME_SERVICES,
  withChecklist = true,
  tone = 'cream',
  spacing = 'md',
  id,
  className,
}: ServiceCardGridProps) {
  const { t } = useTranslation(ELITE_NAMESPACES);
  const titleId = useId();
  const mock = spacing === 'mock';

  return (
    <Section
      tone={tone}
      spacing={mock ? 'none' : spacing}
      id={id}
      aria-labelledby={titleId}
      className={eeCn(mock && 'pb-12 pt-10 lg:pb-8 lg:pt-7', className)}
    >
      <Container>
        <SectionHeader eyebrow={eyebrow} title={title} lead={lead} titleId={titleId} className="gap-2" />
        <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-7 lg:grid-cols-3 lg:gap-8">
          {services.map((service) => {
            const card = service.i18n.card;
            if (!card) return null;
            const cardTitle = t(card.title);
            const checklist = withChecklist ? (t(card.checklist, { returnObjects: true }) as string[]) : undefined;
            return (
              <li key={service.id} className="md:last:odd:col-span-2 lg:last:odd:col-span-1">
                <ServiceCard
                  numeral={service.numeral}
                  icon={service.icon}
                  title={cardTitle}
                  tagline={t(card.tagline)}
                  body={t(card.body)}
                  checklist={Array.isArray(checklist) ? checklist : undefined}
                  link={{
                    label: t(SERVICE_CARD_LINK_KEY),
                    to: service.to,
                    ariaLabel: t(SERVICE_CARD_LINK_ARIA_KEY, { title: cardTitle }),
                  }}
                />
              </li>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
}
