import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { eeCn } from '../primitives/eeCn';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { ToneProvider } from '../layout/ToneProvider';
import { Numeral } from '../primitives/Numeral';
import { Icon } from '../primitives/Icon';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';
import { CheckList } from '../primitives/CheckList';
import { Button } from '../primitives/Button';
import { Divider } from '../primitives/Divider';
import { SkylineIllustration } from './SkylineIllustration';

export interface ServiceDetailProps {
  /** anchor id (SERVICES[].anchor), e.g. "kampovi" → /services#kampovi */
  id?: string;
  numeral: string;
  icon: LucideIcon;
  title: ReactNode;
  tagline: ReactNode;
  /** 1–2 intro paragraphs */
  intro: ReactNode[];
  bullets: ReactNode[];
  /** serif italic closing line (bordo on light) */
  closing?: ReactNode;
  cta?: { label: ReactNode; to: string; icon?: LucideIcon };
  /** media column; default: <ServiceMediaPlaceholder icon numeral /> */
  media?: ReactNode;
  /** media on the left (alternate blocks) */
  reverse?: boolean;
  tone?: SectionProps['tone'];
  spacing?: SectionProps['spacing'];
  /** heading level of the title (default 2) */
  level?: 2 | 3;
  className?: string;
}

/**
 * Usluge page block: [numeral │ icon] → title → serif tagline → intro → checklist →
 * italic closing line → CTA, with a media column on the alternate side (`reverse`).
 * Stacks below lg (media first, kept short).
 */
export function ServiceDetail({
  id,
  numeral,
  icon,
  title,
  tagline,
  intro,
  bullets,
  closing,
  cta,
  media,
  reverse = false,
  tone = 'cream',
  spacing = 'md',
  level = 2,
  className,
}: ServiceDetailProps) {
  const titleId = useId();
  const art = media === undefined ? <ServiceMediaPlaceholder icon={icon} /> : media;

  return (
    <Section tone={tone} spacing={spacing} id={id} aria-labelledby={titleId} className={className}>
      <Container className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
        {art ? (
          <div className={eeCn('lg:col-span-5', reverse ? 'lg:order-first' : 'lg:order-last')}>{art}</div>
        ) : null}
        <div className={eeCn('flex min-w-0 flex-col', art ? 'lg:col-span-7' : 'lg:col-span-8 lg:col-start-3')}>
          <div className="flex items-center gap-5">
            <Numeral value={numeral} withDivider decorative />
            <Icon icon={icon} size={36} />
          </div>
          <Heading id={titleId} level={level} variant="display-lg" className="mt-6">
            {title}
          </Heading>
          <p className="mt-2 font-ee-serif text-ee-subtitle text-ee-ink-muted">{tagline}</p>
          <div className="mt-6 flex max-w-2xl flex-col gap-4">
            {intro.map((paragraph, i) => (
              <Text key={i}>{paragraph}</Text>
            ))}
          </div>
          {bullets.length ? (
            <CheckList items={bullets} className="mt-6 gap-3 sm:grid sm:grid-cols-2 sm:gap-x-8" />
          ) : null}
          {closing ? (
            <div className="mt-8 flex flex-col gap-4">
              <Divider tone="gold" length="rule" />
              <p className="max-w-2xl font-ee-serif text-ee-subtitle italic text-ee-bordo">{closing}</p>
            </div>
          ) : null}
          {cta ? (
            <Button
              asChild
              variant="bordo"
              shape="rounded"
              size="md"
              leadingIcon={cta.icon}
              trailingArrow
              className="mt-8 self-start"
            >
              <Link to={cta.to}>{cta.label}</Link>
            </Button>
          ) : null}
        </div>
      </Container>
    </Section>
  );
}

export interface ServiceMediaPlaceholderProps {
  icon: LucideIcon;
  className?: string;
}

// PLACEHOLDER — replace with client asset (plan §5, §12): one warm-graded photo per service.
/**
 * Decorative media slot until the service photos land: bordo-deep panel with the
 * band glow, champagne inner frame, the service icon in a hairline ring and the
 * skyline line art. aria-hidden.
 */
export function ServiceMediaPlaceholder({ icon: IconCmp, className }: ServiceMediaPlaceholderProps) {
  return (
    <ToneProvider tone="bordo-deep">
      <div
        aria-hidden="true"
        className={eeCn(
          'ee-band-glow relative flex h-48 w-full flex-col items-center justify-center overflow-hidden rounded-ee-lg bg-ee-bordo-deep shadow-ee-card sm:h-72 lg:h-96',
          className,
        )}
      >
        <span className="absolute inset-4 rounded-ee-md border border-ee-champagne/40" />
        <span className="relative flex h-24 w-24 items-center justify-center rounded-ee-pill border border-ee-champagne/60 text-ee-champagne lg:h-32 lg:w-32">
          <IconCmp strokeWidth={1.25} className="h-12 w-12 lg:h-14 lg:w-14" />
        </span>
        <span className="absolute inset-x-8 bottom-4 mx-auto max-w-xs text-ee-champagne opacity-40">
          <SkylineIllustration className="h-auto w-full" />
        </span>
      </div>
    </ToneProvider>
  );
}
