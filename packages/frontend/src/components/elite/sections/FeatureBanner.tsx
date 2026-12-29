import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { eeCn } from '../primitives/eeCn';
import { Section, type SectionProps } from '../layout/Section';
import { Container } from '../layout/Container';
import { Eyebrow } from '../primitives/Eyebrow';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';
import { Button } from '../primitives/Button';
import { Divider } from '../primitives/Divider';
import { SkylineIllustration } from './SkylineIllustration';

export interface FeatureBannerProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  body?: ReactNode;
  cta?: { label: ReactNode; to: string };
  /** decorative illustration (aria-hidden); default: placeholder skyline line art */
  illustration?: ReactNode | null;
  /** bordo (default, mock) or cream (light reuse, e.g. article footers) */
  tone?: 'bordo' | 'cream';
  spacing?: SectionProps['spacing'] | 'mock';
  /** heading level (default 2) */
  level?: 2 | 3;
  id?: string;
  className?: string;
}

/**
 * Full-bleed band: illustration │ eyebrow + italic headline + body … outline pill CTA
 * ("Španija iz prve ruke"). Mobile stacks everything, illustration on top.
 */
export function FeatureBanner({
  eyebrow,
  title,
  body,
  cta,
  illustration,
  tone = 'bordo',
  spacing = 'mock',
  level = 2,
  id,
  className,
}: FeatureBannerProps) {
  const titleId = useId();
  const dark = tone === 'bordo';
  const art = illustration === undefined ? <SkylineIllustration className="h-auto w-full max-w-sm" /> : illustration;

  return (
    <Section
      tone={dark ? 'bordo-deep' : 'cream'}
      spacing={spacing === 'mock' ? 'none' : spacing}
      id={id}
      aria-labelledby={titleId}
      className={eeCn(dark && 'ee-band-glow', spacing === 'mock' && 'py-10 lg:py-5', className)}
    >
      <Container className="flex flex-col gap-8 lg:flex-row lg:items-stretch lg:gap-0">
        {art ? (
          <div
            aria-hidden="true"
            className={eeCn(
              'flex shrink-0 items-end justify-center px-6 lg:w-ee-banner-art lg:pr-10',
              dark ? 'text-ee-champagne' : 'text-ee-bordo',
            )}
          >
            {art}
          </div>
        ) : null}
        {art ? (
          <>
            <Divider className="lg:hidden" />
            <Divider orientation="vertical" length="full" className="hidden lg:block" />
          </>
        ) : null}
        <div className="flex flex-1 flex-col gap-6 lg:flex-row lg:items-center lg:gap-10 lg:py-1 lg:pl-16">
          <div className="flex min-w-0 flex-1 flex-col">
            {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
            <Heading id={titleId} level={level} variant="display-md" italic className="mt-2">
              {title}
            </Heading>
            {body ? (
              <Text className="mt-2 max-w-3xl">
                {body}
              </Text>
            ) : null}
          </div>
          {cta ? (
            <Button asChild variant="outline" shape="pill" size="md" trailingArrow className="self-start px-8 lg:self-center">
              <Link to={cta.to}>{cta.label}</Link>
            </Button>
          ) : null}
        </div>
      </Container>
    </Section>
  );
}
