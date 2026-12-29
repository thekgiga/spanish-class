import type { ElementType, ReactNode } from 'react';
import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export type EyebrowTone = 'bordo' | 'cream' | 'champagne';

export interface EyebrowProps {
  children: ReactNode;
  /** ~70px 1px hairlines on both sides ("—— NAŠE USLUGE ——") */
  rules?: boolean;
  align?: 'left' | 'center';
  /** default: cream on dark, bordo on light. champagne is only legal on dark tones. */
  tone?: EyebrowTone;
  as?: ElementType;
  id?: string;
  className?: string;
}

const textClass: Record<EyebrowTone, string> = {
  bordo: 'text-ee-bordo',
  cream: 'text-ee-cream',
  champagne: 'text-ee-champagne',
};

/** Uppercase, tracked section label. */
export function Eyebrow({ children, rules = false, align = 'left', tone, as: Comp = 'p', id, className }: EyebrowProps) {
  const { isDark } = useTone();
  let resolved: EyebrowTone = tone ?? (isDark ? 'cream' : 'bordo');
  if (!isDark && resolved !== 'bordo') resolved = 'bordo'; // never light text on light grounds
  const rule = <span aria-hidden="true" className="block h-px w-ee-rule shrink-0 bg-current opacity-40" />;
  return (
    <Comp
      id={id}
      className={eeCn(
        'flex items-center gap-6 font-ee-sans text-ee-eyebrow font-semibold uppercase',
        align === 'center' ? 'justify-center text-center' : 'justify-start text-left',
        textClass[resolved],
        className,
      )}
    >
      {rules ? rule : null}
      <span>{children}</span>
      {rules ? rule : null}
    </Comp>
  );
}
