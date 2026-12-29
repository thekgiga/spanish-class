import type { ReactNode } from 'react';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { Divider } from '../primitives/Divider';
import { Text } from '../primitives/Text';

export interface LeadStatementProps {
  /** one or more paragraphs (no heading — continues the section above, e.g. a long hero intro) */
  paragraphs: ReactNode[];
  tone?: SectionProps['tone'];
  spacing?: SectionProps['spacing'];
  id?: string;
  className?: string;
}

/** Centered, narrow lead paragraph(s) under a short champagne rule. Rendered as a <div> band (no landmark). */
export function LeadStatement({ paragraphs, tone = 'white', spacing = 'md', id, className }: LeadStatementProps) {
  return (
    <Section as="div" tone={tone} spacing={spacing} id={id} className={className}>
      <Container size="narrow" className="flex flex-col items-center gap-6">
        <Divider tone="gold" length="rule" />
        {paragraphs.map((paragraph, i) => (
          <Text key={i} variant="lead" align="center" className="max-w-3xl">
            {paragraph}
          </Text>
        ))}
      </Container>
    </Section>
  );
}
