import type { LucideIcon } from 'lucide-react';
import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export type IconSize = 18 | 22 | 28 | 36;
export type IconTone = 'bordo' | 'champagne' | 'cream' | 'ink' | 'inherit';

export interface IconProps {
  icon: LucideIcon;
  /** 22 dropdown rows · 28 default · 36 service cards (18 for inline UI) */
  size?: IconSize;
  /** default: champagne on dark, bordo on light */
  tone?: IconTone;
  /** accessible name; omit for decorative icons (aria-hidden) */
  label?: string;
  className?: string;
}

const toneClass: Record<IconTone, string> = {
  bordo: 'text-ee-bordo',
  champagne: 'text-ee-champagne',
  cream: 'text-ee-cream',
  ink: 'text-ee-ink',
  inherit: '',
};

/** Line icon at the brand stroke weight (1.5). */
export function Icon({ icon: IconCmp, size = 28, tone, label, className }: IconProps) {
  const { isDark } = useTone();
  const resolved = tone ?? (isDark ? 'champagne' : 'bordo');
  return (
    <IconCmp
      size={size}
      strokeWidth={1.5}
      className={eeCn('shrink-0', toneClass[resolved], className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true, focusable: false })}
    />
  );
}
