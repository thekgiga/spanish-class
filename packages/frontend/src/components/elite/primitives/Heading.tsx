import type { HTMLAttributes, ReactNode } from 'react';
import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingVariant = 'display-xl' | 'display-lg' | 'display-md' | 'title' | 'subtitle';
export type HeadingAccent = 'gold' | 'bordo' | 'inherit';
export type HeadingTone = 'default' | 'bordo' | 'on-dark';

export interface HeadingProps extends Omit<HTMLAttributes<HTMLHeadingElement>, 'children'> {
  /** semantic level → h1…h6 (independent of the visual variant) */
  level: HeadingLevel;
  /** default by level: 1 display-xl · 2 display-lg · 3 title · 4–6 subtitle */
  variant?: HeadingVariant;
  /**
   * color of <em> inside (always italic). Default: gold on dark, inherit on light.
   * gold is coerced to bordo on light tones (champagne is never text on light).
   */
  accent?: HeadingAccent;
  /** default: on-dark (cream) on dark tones, default (ink) on light */
  tone?: HeadingTone;
  /** whole heading italic (banner headline) */
  italic?: boolean;
  align?: 'left' | 'center';
  children: ReactNode;
}

const defaultVariant: Record<HeadingLevel, HeadingVariant> = {
  1: 'display-xl',
  2: 'display-lg',
  3: 'title',
  4: 'subtitle',
  5: 'subtitle',
  6: 'subtitle',
};

const variantClass: Record<HeadingVariant, string> = {
  'display-xl': 'text-ee-display-xl font-medium',
  'display-lg': 'text-ee-display-lg font-normal',
  'display-md': 'text-ee-display-md font-normal',
  title: 'text-ee-title font-semibold',
  subtitle: 'text-ee-subtitle font-normal',
};

const toneClass: Record<HeadingTone, string> = {
  default: 'text-ee-ink',
  bordo: 'text-ee-bordo',
  'on-dark': 'text-ee-cream',
};

/** Serif heading. Render i18n `<em>` emphasis with <TransEm> as children. */
export function Heading({
  level,
  variant,
  accent,
  tone,
  italic = false,
  align,
  className,
  children,
  ...rest
}: HeadingProps) {
  const { isDark } = useTone();
  const Tag = `h${level}` as const;
  const resolvedTone = tone ?? (isDark ? 'on-dark' : 'default');
  const onDark = resolvedTone === 'on-dark';
  let resolvedAccent: HeadingAccent = accent ?? (onDark ? 'gold' : 'inherit');
  if (!onDark && resolvedAccent === 'gold') resolvedAccent = 'bordo';
  return (
    <Tag
      className={eeCn(
        'text-balance font-ee-serif',
        variantClass[variant ?? defaultVariant[level]],
        toneClass[resolvedTone],
        `ee-em-${resolvedAccent}`,
        italic && 'italic',
        align === 'center' && 'text-center',
        align === 'left' && 'text-left',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
