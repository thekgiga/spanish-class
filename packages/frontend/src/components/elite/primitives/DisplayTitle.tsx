import type { ReactNode } from 'react';
import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export interface DisplayTitleProps {
  /** roman line ("Znanje otvara vrata.") */
  line1: ReactNode;
  /** italic accent line ("Mi Vam pokazujemo put.") — champagne on dark, bordo on light */
  line2: ReactNode;
  /** default 1 (hero H1) */
  level?: 1 | 2;
  id?: string;
  className?: string;
}

/** Two-line hero title rendered as ONE heading element. */
export function DisplayTitle({ line1, line2, level = 1, id, className }: DisplayTitleProps) {
  const { isDark } = useTone();
  const Tag = `h${level}` as const;
  return (
    <Tag
      id={id}
      className={eeCn(
        'font-ee-serif text-ee-display-xl font-medium',
        isDark ? 'text-ee-cream' : 'text-ee-ink',
        className,
      )}
    >
      <span className="block">{line1}</span>{' '}
      <span className={eeCn('block italic', isDark ? 'text-ee-champagne' : 'text-ee-bordo')}>{line2}</span>
    </Tag>
  );
}
