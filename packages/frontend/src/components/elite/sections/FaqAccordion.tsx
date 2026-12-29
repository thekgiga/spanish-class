import { useId, useState, type ReactNode } from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import { Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { eeCn } from '../primitives/eeCn';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { SectionHeader } from '../primitives/SectionHeader';
import { Text } from '../primitives/Text';
import { ArrowLink } from '../primitives/ArrowLink';
import { Icon } from '../primitives/Icon';
import { FAQ_ITEMS, FAQ_SECTION_KEYS, type FaqItemConfig } from '../config/faq.config';
import { ELITE_NAMESPACES } from '../config/ctas';

export interface FaqAccordionProps {
  title: ReactNode;
  eyebrow?: ReactNode;
  /** default FAQ_ITEMS (the 5 homepage questions); /faq passes its full list */
  items?: readonly FaqItemConfig[];
  /** show the "Pročitajte ceo članak →" link under each answer. Default true */
  withArticleLinks?: boolean;
  /** id of an item open on first render */
  defaultOpen?: string;
  tone?: SectionProps['tone'];
  spacing?: SectionProps['spacing'];
  id?: string;
  className?: string;
}

/**
 * Single-open accordion (Radix, inline — no portal). Questions are h3 buttons
 * with a plus/minus marker; each answer deep-links to its Elite Guide article.
 */
export function FaqAccordion({
  title,
  eyebrow,
  items = FAQ_ITEMS,
  withArticleLinks = true,
  defaultOpen = '',
  tone = 'cream',
  spacing = 'md',
  id,
  className,
}: FaqAccordionProps) {
  const { t } = useTranslation(ELITE_NAMESPACES);
  const titleId = useId();
  const baseId = useId();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Section tone={tone} spacing={spacing} id={id} aria-labelledby={titleId} className={className}>
      <Container size="narrow">
        <SectionHeader eyebrow={eyebrow} title={title} titleId={titleId} />
        <Accordion.Root
          type="single"
          collapsible
          value={open}
          onValueChange={setOpen}
          className="mt-10 border-t border-ee-line lg:mt-12"
        >
          {items.map((item) => {
            const isOpen = open === item.id;
            const questionId = `${baseId}-${item.id}`;
            return (
              <Accordion.Item key={item.id} value={item.id} className="border-b border-ee-line">
                <Accordion.Header asChild>
                  <h3>
                    <Accordion.Trigger
                      id={questionId}
                      className={eeCn(
                        'group flex min-h-ee-control-lg w-full items-center justify-between gap-6 py-5 text-left',
                        'font-ee-serif text-ee-subtitle font-normal text-ee-ink',
                        'transition-colors duration-200 ease-ee hover:text-ee-bordo motion-reduce:transition-none',
                      )}
                    >
                      <span>{t(item.i18n.question)}</span>
                      <span
                        aria-hidden="true"
                        className={eeCn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-ee-pill border border-ee-line transition-colors duration-200 ease-ee',
                          isOpen ? 'border-ee-bordo bg-ee-bordo text-ee-cream' : 'text-ee-bordo group-hover:border-ee-bordo',
                        )}
                      >
                        <Icon icon={isOpen ? Minus : Plus} size={18} tone="inherit" />
                      </span>
                    </Accordion.Trigger>
                  </h3>
                </Accordion.Header>
                <Accordion.Content className="ee-accordion-content">
                  <div className="flex flex-col gap-4 pb-6 pr-14">
                    <Text tone="muted">{t(item.i18n.answer)}</Text>
                    {withArticleLinks ? (
                      <ArrowLink to={item.articleTo} aria-describedby={questionId} className="self-start">
                        {t(FAQ_SECTION_KEYS.readArticle)}
                      </ArrowLink>
                    ) : null}
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            );
          })}
        </Accordion.Root>
      </Container>
    </Section>
  );
}
