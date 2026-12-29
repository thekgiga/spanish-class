import type { ReactNode } from 'react';
import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export interface NumeralProps {
  /** "01", "02"… */
  value: ReactNode;
  /** 1px vertical rule to the right (service cards) */
  withDivider?: boolean;
  /** default: champagne on dark, bordo on light */
  tone?: 'bordo' | 'champagne';
  /** hide from assistive tech when the order is already conveyed (e.g. inside <ol>) */
  decorative?: boolean;
  className?: string;
}

/** Large serif ordinal (40→52px). */
export function Numeral({ value, withDivider = false, tone, decorative = false, className }: NumeralProps) {
  const { isDark } = useTone();
  const resolved = !isDark ? 'bordo' : (tone ?? 'champagne');
  return (
    <span
      aria-hidden={decorative || undefined}
      className={eeCn(
        'inline-flex shrink-0 items-center gap-4 font-ee-serif text-ee-numeral font-medium tabular-nums',
        resolved === 'bordo' ? 'text-ee-bordo' : 'text-ee-champagne',
        className,
      )}
    >
      <span>{value}</span>
      {withDivider ? <span aria-hidden="true" className="block h-10 w-px bg-current opacity-50" /> : null}
    </span>
  );
}
