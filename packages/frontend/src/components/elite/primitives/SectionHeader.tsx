import type { ReactNode } from 'react';
import { eeCn } from './eeCn';
import { Eyebrow } from './Eyebrow';
import { Heading, type HeadingAccent, type HeadingVariant } from './Heading';
import { Text } from './Text';

export interface SectionHeaderProps {
  eyebrow?: ReactNode;
  /** rich title — pass <TransEm i18nKey="…" /> for italic emphasis */
  title: ReactNode;
  lead?: ReactNode;
  align?: 'center' | 'left';
  /** default 2 */
  level?: 2 | 3;
  /** default display-lg */
  variant?: HeadingVariant;
  accent?: HeadingAccent;
  /** eyebrow hairlines; default true when centered */
  eyebrowRules?: boolean;
  /** id on the heading, for <section aria-labelledby> */
  titleId?: string;
  className?: string;
}

/** Eyebrow + title + optional lead at the top of a section. Tone comes from the parent Section. */
export function SectionHeader({
  eyebrow,
  title,
  lead,
  align = 'center',
  level = 2,
  variant = 'display-lg',
  accent,
  eyebrowRules,
  titleId,
  className,
}: SectionHeaderProps) {
  const centered = align === 'center';
  return (
    <header className={eeCn('flex flex-col gap-3', centered ? 'items-center text-center' : 'items-start text-left', className)}>
      {eyebrow ? (
        <Eyebrow align={align} rules={eyebrowRules ?? centered}>
          {eyebrow}
        </Eyebrow>
      ) : null}
      <Heading id={titleId} level={level} variant={variant} accent={accent} align={align}>
        {title}
      </Heading>
      {lead ? (
        <Text variant="lead" tone="muted" align={centered ? 'center' : 'left'} className={eeCn('mt-1 max-w-3xl')}>
          {lead}
        </Text>
      ) : null}
    </header>
  );
}
