import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export type TextVariant = 'lead' | 'body' | 'compact' | 'small';
export type TextTone = 'default' | 'muted' | 'on-dark' | 'on-dark-muted';

export interface TextProps extends HTMLAttributes<HTMLElement> {
  /** lead 18→20 · body 16 · compact 15/22 (card body) · small 14 (all sans) */
  variant?: TextVariant;
  /** default: on-dark (cream 90%) on dark tones, default (ink) on light */
  tone?: TextTone;
  align?: 'left' | 'center';
  as?: ElementType;
  children: ReactNode;
}

const variantClass: Record<TextVariant, string> = {
  lead: 'text-ee-lead',
  body: 'text-ee-body',
  compact: 'text-ee-compact',
  small: 'text-ee-small',
};

const toneClass: Record<TextTone, string> = {
  default: 'text-ee-ink',
  muted: 'text-ee-ink-muted',
  'on-dark': 'text-ee-cream/90',
  'on-dark-muted': 'text-ee-cream/75',
};

/** Paragraph text. Constrain line length with `className="max-w-xl"` etc. */
export function Text({ variant = 'body', tone, align, as: Comp = 'p', className, children, ...rest }: TextProps) {
  const { isDark } = useTone();
  let resolved: TextTone = tone ?? (isDark ? 'on-dark' : 'default');
  if (isDark && tone === 'muted') resolved = 'on-dark-muted';
  return (
    <Comp
      className={eeCn(
        'font-ee-sans font-normal',
        variantClass[variant],
        toneClass[resolved],
        align === 'center' && 'text-center',
        className,
      )}
      {...rest}
    >
      {children}
    </Comp>
  );
}
