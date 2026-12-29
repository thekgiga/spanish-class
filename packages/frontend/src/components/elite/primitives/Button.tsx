import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { ArrowRight, type LucideIcon } from 'lucide-react';
import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export type ButtonVariant = 'gold' | 'outline-light' | 'outline-dark' | 'bordo' | 'outline';
export type ButtonShape = 'rounded' | 'pill';
export type ButtonSize = 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * gold (default) · outline-light (on dark) · outline-dark (on light) · bordo ·
   * outline = auto: outline-light on dark tones, outline-dark on light.
   */
  variant?: ButtonVariant;
  /** rounded = 10px (hero CTAs) · pill (header CTA, banner) */
  shape?: ButtonShape;
  /** md 48px / 17px text · lg 54px / 20px text (hero CTAs) */
  size?: ButtonSize;
  leadingIcon?: LucideIcon;
  trailingArrow?: boolean;
  /** stretch to the container width (mobile CTAs) */
  fullWidth?: boolean;
  /** render the single child (e.g. react-router <Link>) with button styling */
  asChild?: boolean;
}

const buttonVariants = cva(
  [
    'group/button relative inline-flex shrink-0 select-none items-center justify-center gap-2.5 whitespace-nowrap',
    'font-ee-sans text-ee-button font-semibold no-underline',
    'transition duration-200 ease-ee motion-reduce:transition-none',
    'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
  ],
  {
    variants: {
      variant: {
        gold: 'bg-ee-champagne text-ee-bordo-deep shadow-ee-cta hover:bg-ee-champagne-hover',
        'outline-light': 'border-ee border-ee-cream/90 bg-transparent text-ee-cream hover:border-ee-cream hover:bg-ee-cream/10',
        'outline-dark': 'border-ee border-ee-bordo bg-transparent text-ee-bordo hover:bg-ee-bordo-tint',
        bordo: 'bg-ee-bordo text-ee-cream shadow-ee-cta hover:bg-ee-bordo-deep',
      },
      shape: {
        rounded: 'rounded-ee-md',
        pill: 'rounded-ee-pill',
      },
      size: {
        md: 'h-ee-control-md px-6',
        lg: 'h-ee-control-lg px-7 text-ee-button-lg',
      },
    },
  },
);

/**
 * CTA button. Use `asChild` to style a router link:
 * `<Button asChild leadingIcon={CalendarDays} trailingArrow><Link to="/contact">…</Link></Button>`
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'gold',
    shape = 'rounded',
    size = 'md',
    leadingIcon: LeadingIcon,
    trailingArrow = false,
    fullWidth = false,
    asChild = false,
    className,
    children,
    type,
    ...rest
  },
  ref,
) {
  const { isDark } = useTone();
  const resolved = variant === 'outline' ? (isDark ? 'outline-light' : 'outline-dark') : variant;
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : (type ?? 'button')}
      className={eeCn(buttonVariants({ variant: resolved, shape, size }), fullWidth && 'w-full', className)}
      {...rest}
    >
      {LeadingIcon ? <LeadingIcon aria-hidden="true" size={20} strokeWidth={1.75} className="shrink-0" /> : null}
      <Slottable>{children}</Slottable>
      {trailingArrow ? (
        <ArrowRight
          aria-hidden="true"
          size={20}
          strokeWidth={1.75}
          className="shrink-0 transition-transform duration-200 ease-ee group-hover/button:translate-x-ee-nudge motion-reduce:transition-none motion-reduce:group-hover/button:translate-x-0"
        />
      ) : null}
    </Comp>
  );
});
