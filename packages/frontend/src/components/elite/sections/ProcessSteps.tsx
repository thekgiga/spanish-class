import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { eeCn } from '../primitives/eeCn';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { SectionHeader } from '../primitives/SectionHeader';
import { Numeral } from '../primitives/Numeral';
import { Icon } from '../primitives/Icon';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';
import { Button } from '../primitives/Button';
import { PROCESS_STEPS, type ProcessStepConfig } from '../config/process.config';
import { ELITE_NAMESPACES } from '../config/ctas';

export interface ProcessStepsProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** default PROCESS_STEPS (4) */
  steps?: readonly ProcessStepConfig[];
  /** section CTA ("Kako izgleda saradnja"); omit on /about itself */
  cta?: { label: ReactNode; to: string };
  /** show the step line icon next to the title. Default true */
  withIcons?: boolean;
  tone?: SectionProps['tone'];
  spacing?: SectionProps['spacing'];
  /** anchor, e.g. COLLABORATION_ANCHOR ('saradnja') on /about */
  id?: string;
  className?: string;
}

/**
 * "Vaš cilj. Naš plan." — numbered steps on a champagne hairline connector
 * (horizontal ≥1024, vertical below). Rendered as an <ol>; numerals are decorative.
 */
export function ProcessSteps({
  eyebrow,
  title,
  lead,
  steps = PROCESS_STEPS,
  cta,
  withIcons = true,
  tone = 'white',
  spacing = 'md',
  id,
  className,
}: ProcessStepsProps) {
  const { t } = useTranslation(ELITE_NAMESPACES);
  const titleId = useId();
  const surface = tone === 'white' ? 'bg-ee-white' : tone === 'cream' ? 'bg-ee-cream' : tone === 'bordo' ? 'bg-ee-bordo' : 'bg-ee-bordo-deep';

  return (
    <Section tone={tone} spacing={spacing} id={id} aria-labelledby={titleId} className={eeCn('scroll-mt-24', className)}>
      <Container>
        <SectionHeader eyebrow={eyebrow} title={title} lead={lead} titleId={titleId} />
        <ol className="mt-10 grid grid-cols-1 gap-y-10 lg:mt-14 lg:grid-cols-4 lg:gap-y-0">
          {steps.map((step, i) => {
            const last = i === steps.length - 1;
            return (
              <li key={step.id} className="relative flex gap-6 lg:flex-col lg:items-center lg:gap-0 lg:px-5 lg:text-center">
                {/* connectors (decorative) */}
                {!last ? (
                  <>
                    <span aria-hidden="true" className="absolute left-0 top-0 hidden h-px w-full translate-x-1/2 translate-y-6 bg-ee-champagne lg:block" />
                    <span aria-hidden="true" className="absolute -bottom-10 left-6 top-14 w-px bg-ee-champagne lg:hidden" />
                  </>
                ) : null}
                <span className={eeCn('relative z-10 flex h-12 shrink-0 items-center justify-center lg:px-5', surface)}>
                  <Numeral value={step.numeral} decorative />
                </span>
                <div className="flex min-w-0 flex-col lg:mt-6 lg:items-center">
                  <div className="flex items-center gap-3">
                    {withIcons ? <Icon icon={step.icon} size={22} /> : null}
                    <Heading level={3} variant="title">
                      {t(step.i18n.title)}
                    </Heading>
                  </div>
                  <Text tone="muted" className="mt-3 max-w-xs">
                    {t(step.i18n.text)}
                  </Text>
                </div>
              </li>
            );
          })}
        </ol>
        {cta ? (
          <div className="mt-12 flex justify-center lg:mt-14">
            <Button asChild variant="outline" shape="pill" size="md" trailingArrow>
              <Link to={cta.to}>{cta.label}</Link>
            </Button>
          </div>
        ) : null}
      </Container>
    </Section>
  );
}
