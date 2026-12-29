import type { ReactNode } from 'react';
import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export interface PullQuoteProps {
  children: ReactNode;
  cite?: ReactNode;
  align?: 'center' | 'left';
  /** sm = subtitle size (article highlights) · lg = display-md (About teaser). Default lg */
  size?: 'sm' | 'lg';
  className?: string;
}

/**
 * Serif italic quote. Rule: champagne on dark, bordo on light (short top rule
 * when centered, left rule when left-aligned).
 */
export function PullQuote({ children, cite, align = 'center', size = 'lg', className }: PullQuoteProps) {
  const { isDark } = useTone();
  const centered = align === 'center';
  const ruleColor = isDark ? 'bg-ee-champagne' : 'bg-ee-bordo/40';
  return (
    <figure
      className={eeCn(
        'relative flex flex-col gap-5',
        centered ? 'items-center text-center' : 'items-start pl-6 text-left',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={eeCn('block', ruleColor, centered ? 'h-px w-ee-rule' : 'absolute inset-y-0 left-0 w-px')}
      />
      <blockquote
        className={eeCn(
          'font-ee-serif font-normal italic',
          size === 'lg' ? 'text-ee-display-md' : 'text-ee-subtitle',
          isDark ? 'text-ee-cream' : 'text-ee-ink',
        )}
      >
        {children}
      </blockquote>
      {cite ? (
        <figcaption
          className={eeCn(
            'font-ee-sans text-ee-eyebrow font-semibold uppercase',
            isDark ? 'text-ee-champagne' : 'text-ee-bordo',
          )}
        >
          {cite}
        </figcaption>
      ) : null}
    </figure>
  );
}
