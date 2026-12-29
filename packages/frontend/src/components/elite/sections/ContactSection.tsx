import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { eeCn } from '../primitives/eeCn';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { Card } from '../primitives/Card';
import { Heading } from '../primitives/Heading';
import { Eyebrow } from '../primitives/Eyebrow';
import { CheckList } from '../primitives/CheckList';
import { Divider } from '../primitives/Divider';
import { ELITE_NAMESPACES } from '../config/ctas';
import { FOOTER_CONTACT } from '../config/navigation.config';
import { ConsultationForm, type ConsultationFormProps } from './ConsultationForm';

const PLACEHOLDER = /^PLACEHOLDER_/;

export interface ContactSectionProps {
  /** accessible name of the band (no visible h2 — the form steps carry the h2s) */
  label: string;
  /** aside heading, e.g. "Kontakt informacije" */
  asideTitle: ReactNode;
  /** optional reassurance block under the contact details */
  reassuranceTitle?: ReactNode;
  reassurance?: readonly ReactNode[];
  /** forwarded to ConsultationForm */
  form?: ConsultationFormProps;
  tone?: SectionProps['tone'];
  spacing?: SectionProps['spacing'];
  id?: string;
  className?: string;
}

/**
 * Kontakt band: white form card (ConsultationForm) │ aside with the contact
 * details (FOOTER_CONTACT — same source as the footer; PLACEHOLDER_* values
 * render as plain text with `data-placeholder`) and reassurance points.
 * Stacks on mobile, form first.
 */
export function ContactSection({
  label,
  asideTitle,
  reassuranceTitle,
  reassurance,
  form,
  tone = 'cream',
  spacing = 'md',
  id,
  className,
}: ContactSectionProps) {
  const { t } = useTranslation(ELITE_NAMESPACES);
  const asideId = useId();

  return (
    <Section tone={tone} spacing={spacing} id={id} aria-label={label} className={className}>
      <Container className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <Card surface="white" padding="lg" className="min-w-0 lg:col-span-8">
          <ConsultationForm {...form} />
        </Card>

        <aside aria-labelledby={asideId} className="flex min-w-0 flex-col gap-8 lg:col-span-4 lg:pt-4">
          <div className="flex flex-col gap-5">
            <Heading id={asideId} level={2} variant="title">
              {asideTitle}
            </Heading>
            <Divider tone="gold" length="rule" />
            <dl className="flex flex-col gap-4">
              {FOOTER_CONTACT.map((c) => {
                const value = t(c.valueKey);
                const placeholder = PLACEHOLDER.test(value);
                return (
                  <div key={c.id} className="flex flex-col gap-1">
                    <dt>
                      <Eyebrow as="span">{t(c.labelKey)}</Eyebrow>
                    </dt>
                    <dd data-placeholder={placeholder || undefined} className="font-ee-sans text-ee-body text-ee-ink">
                      {c.hrefPrefix && !placeholder ? (
                        <a
                          href={`${c.hrefPrefix}${value.replace(/\s+/g, '')}`}
                          className={eeCn(
                            'inline-flex min-h-11 items-center break-all text-ee-bordo underline decoration-ee-line underline-offset-4',
                            'transition-colors duration-200 ease-ee hover:decoration-ee-bordo motion-reduce:transition-none',
                          )}
                        >
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          {reassurance && reassurance.length > 0 ? (
            <Card surface="cream" padding="md" className="flex flex-col gap-4">
              {reassuranceTitle ? (
                <Heading level={3} variant="subtitle">
                  {reassuranceTitle}
                </Heading>
              ) : null}
              <CheckList items={[...reassurance]} size="small" />
            </Card>
          ) : null}
        </aside>
      </Container>
    </Section>
  );
}
