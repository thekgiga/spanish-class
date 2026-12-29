import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export interface BreadcrumbItem {
  label: ReactNode;
  /** omit for the current page (rendered as plain text with aria-current) */
  to?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  /** translated nav label, e.g. "Elite Guide" */
  ariaLabel: string;
  className?: string;
}

/** Small "Početna › Elite Guide › Article" trail. Cream on dark, ink-muted on light. */
export function Breadcrumbs({ items, ariaLabel, className }: BreadcrumbsProps) {
  const { isDark } = useTone();
  const linkClass = eeCn(
    'inline-flex min-h-11 items-center underline-offset-4 transition-colors duration-200 ease-ee hover:underline motion-reduce:transition-none',
    isDark ? 'text-ee-cream/80 hover:text-ee-cream' : 'text-ee-ink-muted hover:text-ee-bordo',
  );
  return (
    <nav aria-label={ariaLabel} className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 font-ee-sans text-ee-small">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex min-w-0 items-center gap-2">
              {item.to && !last ? (
                <Link to={item.to} className={linkClass}>
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? 'page' : undefined}
                  className={eeCn('line-clamp-1', isDark ? 'text-ee-cream' : 'text-ee-ink')}
                >
                  {item.label}
                </span>
              )}
              {!last ? (
                <ChevronRight
                  aria-hidden="true"
                  size={14}
                  strokeWidth={1.5}
                  className={eeCn('shrink-0', isDark ? 'text-ee-champagne' : 'text-ee-bordo/60')}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
