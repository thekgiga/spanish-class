import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export interface CheckListProps {
  items: ReactNode[];
  marker?: 'check' | 'dot';
  /** default: on-dark on dark tones, default on light */
  tone?: 'default' | 'on-dark';
  size?: 'body' | 'small';
  className?: string;
}

/** Bulleted list with check or dot markers (bordo on light, champagne on dark). */
export function CheckList({ items, marker = 'check', tone, size = 'body', className }: CheckListProps) {
  const { isDark } = useTone();
  const onDark = (tone ?? (isDark ? 'on-dark' : 'default')) === 'on-dark';
  return (
    <ul
      className={eeCn(
        'flex flex-col gap-2 font-ee-sans',
        size === 'body' ? 'text-ee-body' : 'text-ee-small',
        onDark ? 'text-ee-cream/90' : 'text-ee-ink',
        className,
      )}
    >
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3">
          {marker === 'check' ? (
            <Check
              aria-hidden="true"
              size={18}
              strokeWidth={2}
              className={eeCn('mt-1 shrink-0', onDark ? 'text-ee-champagne' : 'text-ee-bordo')}
            />
          ) : (
            <span
              aria-hidden="true"
              className={eeCn('mt-2.5 block h-1.5 w-1.5 shrink-0 rounded-ee-pill', onDark ? 'bg-ee-champagne' : 'bg-ee-bordo')}
            />
          )}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
