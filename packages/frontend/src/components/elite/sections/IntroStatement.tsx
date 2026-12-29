import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { SectionHeader } from '../primitives/SectionHeader';
import { Text } from '../primitives/Text';
import { Button } from '../primitives/Button';

export interface IntroStatementProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  body: ReactNode;
  cta?: { label: ReactNode; to: string };
  tone?: SectionProps['tone'];
  spacing?: SectionProps['spacing'];
  id?: string;
  className?: string;
}

/** Centered statement: title, one paragraph, outline button ("Mogućnosti počinju dobrim izborom." → O nama). */
export function IntroStatement({ eyebrow, title, body, cta, tone = 'white', spacing = 'md', id, className }: IntroStatementProps) {
  const titleId = useId();
  return (
    <Section tone={tone} spacing={spacing} id={id} aria-labelledby={titleId} className={className}>
      <Container size="narrow" className="flex flex-col items-center">
        <SectionHeader eyebrow={eyebrow} title={title} titleId={titleId} />
        <Text variant="lead" tone="muted" align="center" className="mt-5 max-w-3xl">
          {body}
        </Text>
        {cta ? (
          <Button asChild variant="outline" shape="pill" size="md" trailingArrow className="mt-8">
            <Link to={cta.to}>{cta.label}</Link>
          </Button>
        ) : null}
      </Container>
    </Section>
  );
}
