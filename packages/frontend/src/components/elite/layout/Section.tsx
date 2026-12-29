import { forwardRef, type ElementType, type HTMLAttributes } from 'react';
import { cva } from 'class-variance-authority';
import { eeCn } from '../primitives/eeCn';
import { ToneContext, isDarkTone, type EliteTone } from './toneContext';

export type SectionSpacing = 'none' | 'sm' | 'md' | 'lg';

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  tone?: EliteTone;
  /** vertical padding: sm 32→48 · md 64→96 · lg 80→128 (mobile → ≥1024) */
  spacing?: SectionSpacing;
  as?: ElementType;
}

const sectionVariants = cva('relative isolate', {
  variants: {
    tone: {
      cream: 'bg-ee-cream text-ee-ink',
      white: 'bg-ee-white text-ee-ink',
      bordo: 'ee-on-dark bg-ee-bordo text-ee-cream',
      'bordo-deep': 'ee-on-dark bg-ee-bordo-deep text-ee-cream',
    },
    spacing: {
      none: '',
      sm: 'py-8 lg:py-12',
      md: 'py-16 lg:py-24',
      lg: 'py-20 lg:py-32',
    },
  },
});

/**
 * Full-bleed band. Paints background + text color, sets `data-tone` (focus-ring
 * color in elite.tokens.css) and provides ToneContext so children auto-pick
 * on-dark / on-light defaults. Put a <Container> inside.
 */
export const Section = forwardRef<HTMLElement, SectionProps>(function Section(
  { tone = 'cream', spacing = 'md', as: Comp = 'section', className, ...rest },
  ref,
) {
  return (
    <ToneContext.Provider value={tone}>
      <Comp
        ref={ref}
        data-tone={tone}
        data-dark={isDarkTone(tone) || undefined}
        className={eeCn(sectionVariants({ tone, spacing }), className)}
        {...rest}
      />
    </ToneContext.Provider>
  );
});
