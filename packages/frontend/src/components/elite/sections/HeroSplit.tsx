import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { eeCn } from '../primitives/eeCn';
import { Section } from '../layout/Section';
import { Container } from '../layout/Container';
import { Cluster } from '../layout/Cluster';
import { Button } from '../primitives/Button';
import { DisplayTitle } from '../primitives/DisplayTitle';
import { Heading } from '../primitives/Heading';
import { Eyebrow } from '../primitives/Eyebrow';
import { Text } from '../primitives/Text';

export interface HeroImage {
  src: string;
  srcSet?: string;
  sizes?: string;
  /** meaningful alt text (translated) */
  alt: string;
  width: number;
  height: number;
}

export interface HeroCta {
  label: ReactNode;
  to: string;
  icon?: LucideIcon;
  /** default: primary true, secondary false */
  trailingArrow?: boolean;
}

export interface HeroSplitProps {
  /** two-line display title (roman line + italic accent line) */
  titleLine1?: ReactNode;
  titleLine2?: ReactNode;
  /** single title (rendered as the page h1) — used when line1/line2 are not given */
  title?: ReactNode;
  eyebrow?: ReactNode;
  lead?: ReactNode;
  primaryCta?: HeroCta;
  secondaryCta?: HeroCta;
  image: HeroImage;
  /** decorative foreground (e.g. the blurred leaf cutout); rendered aria-hidden top-left */
  decoration?: ReactNode;
  /** home = 406px band (mock) · compact = 320px inner-page hero */
  size?: 'home' | 'compact';
  /**
   * band = photo fills the whole band behind the overlay (default) ·
   * split = photo occupies the right 60% only, anchored left (use for photos
   * whose subject sits in their left third, e.g. the Madrid/Metropolis shot)
   */
  imageLayout?: 'band' | 'split';
  id?: string;
  className?: string;
}

/**
 * Split hero: photo on the right ~60%, bordo → terracotta haze overlay, copy on
 * the left. Mobile: photo on top, copy below on bordo. One fade-up on load
 * (static under reduced motion). The image is the LCP element: eager,
 * fetchpriority=high, explicit dimensions.
 */
export function HeroSplit({
  titleLine1,
  titleLine2,
  title,
  eyebrow,
  lead,
  primaryCta,
  secondaryCta,
  image,
  decoration,
  size = 'home',
  imageLayout = 'band',
  id,
  className,
}: HeroSplitProps) {
  const reduceMotion = useReducedMotion();
  const headingId = useId();
  const compact = size === 'compact';
  const split = imageLayout === 'split';

  const heading =
    titleLine1 !== undefined && titleLine2 !== undefined ? (
      <DisplayTitle id={headingId} line1={titleLine1} line2={titleLine2} />
    ) : (
      <Heading id={headingId} level={1} variant={compact ? 'display-lg' : 'display-xl'}>
        {title}
      </Heading>
    );

  return (
    <Section
      tone="bordo-deep"
      spacing="none"
      id={id}
      aria-labelledby={headingId}
      className={eeCn('overflow-hidden', className)}
    >
      {/* Photo: in flow on mobile; on desktop it fills the band (object-right) and the overlay hides its left ~40% */}
      <div
        className={eeCn(
          'relative h-72 sm:h-96 lg:absolute lg:h-auto',
          split ? 'lg:inset-y-0 lg:right-0 lg:w-3/5' : 'lg:inset-0',
        )}
      >
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes={image.sizes ?? (split ? '(min-width: 1024px) 60vw, 100vw' : '100vw')}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="eager"
          decoding="async"
          {...({ fetchpriority: 'high' } as Record<string, string>)}
          className={eeCn('absolute inset-0 h-full w-full object-cover', split ? 'object-left' : 'lg:object-right')}
        />
        <div aria-hidden="true" className="ee-hero-overlay-mobile absolute inset-0 lg:hidden" />
      </div>
      <div
        aria-hidden="true"
        className={eeCn(
          'pointer-events-none absolute inset-0 hidden lg:block',
          split ? 'ee-hero-overlay-split' : 'ee-hero-overlay',
        )}
      />
      {decoration ? (
        <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 hidden lg:block">
          {decoration}
        </div>
      ) : null}

      <Container className="relative">
        <div
          className={eeCn(
            'flex items-center py-10 lg:py-12 xl:pl-ee-hero-inset',
            compact ? 'lg:min-h-ee-hero-compact' : 'lg:min-h-ee-hero',
          )}
        >
          <motion.div
            className="flex max-w-3xl flex-col"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 0.61, 0.36, 1] }}
          >
            {eyebrow ? (
              <Eyebrow tone="champagne" className="mb-4">
                {eyebrow}
              </Eyebrow>
            ) : null}
            {heading}
            {lead ? (
              <Text variant="lead" className="mt-3 max-w-ee-hero-copy">
                {lead}
              </Text>
            ) : null}
            {primaryCta || secondaryCta ? (
              <Cluster gap="lg" className="mt-7">
                {primaryCta ? (
                  <Button
                    asChild
                    variant="gold"
                    shape="rounded"
                    size="lg"
                    leadingIcon={primaryCta.icon}
                    trailingArrow={primaryCta.trailingArrow ?? true}
                  >
                    <Link to={primaryCta.to}>{primaryCta.label}</Link>
                  </Button>
                ) : null}
                {secondaryCta ? (
                  <Button
                    asChild
                    variant="outline-light"
                    shape="rounded"
                    size="lg"
                    leadingIcon={secondaryCta.icon}
                    trailingArrow={secondaryCta.trailingArrow ?? false}
                  >
                    <Link to={secondaryCta.to}>{secondaryCta.label}</Link>
                  </Button>
                ) : null}
              </Cluster>
            ) : null}
          </motion.div>
        </div>
      </Container>
    </Section>
  );
}
