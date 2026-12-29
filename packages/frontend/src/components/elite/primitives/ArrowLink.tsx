import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { Link, type To } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export type ArrowLinkTone = 'bordo' | 'cream';

export interface ArrowLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> {
  /** internal route → react-router <Link>; otherwise use `href` (renders <a>) */
  to?: To;
  /** default: cream on dark tones, bordo on light */
  tone?: ArrowLinkTone;
  children: ReactNode;
}

const toneClass: Record<ArrowLinkTone, string> = {
  bordo: 'text-ee-bordo hover:text-ee-bordo-deep',
  cream: 'text-ee-cream hover:text-ee-white',
};

/**
 * Text link with a trailing arrow ("Saznajte više →"). The hit area is
 * extended with an invisible ::after so the touch target reaches 44px without
 * changing layout.
 */
export const ArrowLink = forwardRef<HTMLAnchorElement, ArrowLinkProps>(function ArrowLink(
  { to, tone, className, children, ...rest },
  ref,
) {
  const { isDark } = useTone();
  const resolved = tone ?? (isDark ? 'cream' : 'bordo');
  const classes = eeCn(
    'group/arrow relative inline-flex items-center gap-2 font-ee-sans text-ee-button font-semibold no-underline',
    'transition-colors duration-200 ease-ee motion-reduce:transition-none',
    'after:absolute after:-inset-x-1 after:-inset-y-3',
    toneClass[resolved],
    className,
  );
  const content = (
    <>
      <span>{children}</span>
      <ArrowRight
        aria-hidden="true"
        size={18}
        strokeWidth={1.75}
        className="shrink-0 transition-transform duration-200 ease-ee group-hover/arrow:translate-x-ee-nudge motion-reduce:transition-none motion-reduce:group-hover/arrow:translate-x-0"
      />
    </>
  );

  if (to !== undefined) {
    return (
      <Link ref={ref} to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  return (
    <a ref={ref} className={classes} {...rest}>
      {content}
    </a>
  );
});
