import { useId, type ReactNode } from 'react';
import { eeCn } from '../primitives/eeCn';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { Eyebrow } from '../primitives/Eyebrow';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';
import { Divider } from '../primitives/Divider';

export interface FounderStoryProps {
  /** section label ("O osnivačici"); rendered as the h2 when there is no title */
  eyebrow: ReactNode;
  /** optional serif title under the eyebrow (then the title is the h2) */
  title?: ReactNode;
  /** story paragraphs; the first renders as a lead */
  paragraphs: ReactNode[];
  /** portrait slot (e.g. <PortraitPlaceholder/> until the founder photo lands) */
  portrait?: ReactNode;
  /** portrait on the right */
  reverse?: boolean;
  tone?: SectionProps['tone'];
  spacing?: SectionProps['spacing'];
  id?: string;
  className?: string;
}

/** Editorial two-column story: portrait (sticky ≥lg) │ eyebrow + paragraphs. */
export function FounderStory({
  eyebrow,
  title,
  paragraphs,
  portrait,
  reverse = false,
  tone = 'cream',
  spacing = 'md',
  id,
  className,
}: FounderStoryProps) {
  const titleId = useId();
  return (
    <Section tone={tone} spacing={spacing} id={id} aria-labelledby={titleId} className={className}>
      <Container className={eeCn('grid grid-cols-1 gap-10', portrait ? 'lg:grid-cols-12 lg:gap-16' : 'max-w-ee-narrow')}>
        {portrait ? (
          <div className={eeCn('mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none', reverse && 'lg:order-last')}>
            <div className="lg:sticky lg:top-28">{portrait}</div>
          </div>
        ) : null}
        <div className={eeCn('flex min-w-0 flex-col', portrait && 'lg:col-span-7')}>
          {title ? (
            <>
              <Eyebrow>{eyebrow}</Eyebrow>
              <Heading id={titleId} level={2} className="mt-3">
                {title}
              </Heading>
            </>
          ) : (
            <Eyebrow as="h2" id={titleId}>
              {eyebrow}
            </Eyebrow>
          )}
          <Divider tone="gold" length="rule" className="mt-6" />
          <div className="mt-6 flex max-w-2xl flex-col gap-5">
            {paragraphs.map((paragraph, i) => (
              <Text key={i} variant={i === 0 ? 'lead' : 'body'}>
                {paragraph}
              </Text>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
