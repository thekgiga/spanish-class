import { useId, type ReactNode } from 'react';
import { eeCn } from '../primitives/eeCn';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { Eyebrow } from '../primitives/Eyebrow';
import { PullQuote } from '../primitives/PullQuote';
import { ArrowLink } from '../primitives/ArrowLink';
import { Logo } from '../primitives/Logo';

export interface AboutTeaserProps {
  /** section label (rendered as the section h2, eyebrow style) */
  eyebrow: ReactNode;
  quote: ReactNode;
  cite?: ReactNode;
  link?: { label: ReactNode; to: string };
  /** optional portrait (e.g. <PortraitPlaceholder/> until the founder photo lands) */
  portrait?: ReactNode;
  tone?: SectionProps['tone'];
  spacing?: SectionProps['spacing'];
  id?: string;
  className?: string;
}

/** "O nama" teaser: serif italic pull quote + link, optional portrait on the left. */
export function AboutTeaser({ eyebrow, quote, cite, link, portrait, tone = 'white', spacing = 'md', id, className }: AboutTeaserProps) {
  const titleId = useId();
  return (
    <Section tone={tone} spacing={spacing} id={id} aria-labelledby={titleId} className={className}>
      <Container
        className={eeCn(
          'grid grid-cols-1 items-center gap-10',
          portrait ? 'lg:grid-cols-12 lg:gap-16' : 'max-w-ee-narrow',
        )}
      >
        {portrait ? <div className="mx-auto w-full max-w-sm lg:col-span-4 lg:max-w-none">{portrait}</div> : null}
        <div className={eeCn('flex flex-col gap-6', portrait ? 'items-start lg:col-span-8' : 'items-center')}>
          <Eyebrow as="h2" id={titleId} rules={!portrait} align={portrait ? 'left' : 'center'}>
            {eyebrow}
          </Eyebrow>
          <PullQuote align={portrait ? 'left' : 'center'} cite={cite}>
            {quote}
          </PullQuote>
          {link ? <ArrowLink to={link.to}>{link.label}</ArrowLink> : null}
        </div>
      </Container>
    </Section>
  );
}

export interface PortraitPlaceholderProps {
  className?: string;
}

// PLACEHOLDER — replace with client asset (plan §12): founder portrait (≥1200px, warm grade).
/** Neutral portrait slot: cream panel, champagne inner frame, faint monogram. Decorative. */
export function PortraitPlaceholder({ className }: PortraitPlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={eeCn(
        'relative flex h-64 w-full items-center sm:h-80 lg:h-96 justify-center overflow-hidden rounded-ee-lg border border-ee-line bg-ee-cream shadow-ee-card',
        className,
      )}
    >
      <span className="absolute inset-4 rounded-ee-md border border-ee-champagne/60" />
      <span className="opacity-20">
        <Logo tone="on-light" height={64} alt="" />
      </span>
    </div>
  );
}
