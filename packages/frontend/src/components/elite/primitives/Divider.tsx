import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export type DividerTone = 'gold' | 'bordo' | 'line' | 'cream';
export type DividerLength = 'full' | 'rule' | 'sm' | 'md' | 'lg';

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  /** default: gold on dark tones, line on light */
  tone?: DividerTone;
  /**
   * horizontal: full 100% · rule 70px (eyebrow) · sm 48 · md 96 · lg 160
   * vertical:   full 100% (self-stretch) · rule/sm 40 · md 64 · lg 96
   */
  length?: DividerLength;
  /** set when the divider separates content semantically (renders role=separator) */
  semantic?: boolean;
  className?: string;
}

const toneClass: Record<DividerTone, string> = {
  gold: 'bg-ee-champagne',
  bordo: 'bg-ee-bordo/40',
  line: 'bg-ee-line',
  cream: 'bg-ee-cream/40',
};

const hLength: Record<DividerLength, string> = {
  full: 'w-full',
  rule: 'w-ee-rule',
  sm: 'w-12',
  md: 'w-24',
  lg: 'w-40',
};
const vLength: Record<DividerLength, string> = {
  full: 'self-stretch',
  rule: 'h-10',
  sm: 'h-10',
  md: 'h-16',
  lg: 'h-24',
};

/** 1px hairline. Decorative (aria-hidden) by default. */
export function Divider({ orientation = 'horizontal', tone, length = 'full', semantic = false, className }: DividerProps) {
  const { isDark } = useTone();
  const resolved = tone ?? (isDark ? 'gold' : 'line');
  const horizontal = orientation === 'horizontal';
  return (
    <span
      {...(semantic
        ? { role: 'separator', 'aria-orientation': orientation }
        : { 'aria-hidden': true })}
      className={eeCn(
        'block shrink-0',
        horizontal ? 'h-px' : 'w-px',
        horizontal ? hLength[length] : vLength[length],
        toneClass[resolved],
        className,
      )}
    />
  );
}
