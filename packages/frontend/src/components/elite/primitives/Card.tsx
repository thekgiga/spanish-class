import { forwardRef, type ElementType, type HTMLAttributes } from 'react';
import { cva } from 'class-variance-authority';
import { eeCn } from './eeCn';
import { ToneContext } from '../layout/toneContext';

export type CardSurface = 'white' | 'cream';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  surface?: CardSurface;
  /** hover / focus-within: lift 2px + deeper shadow */
  interactive?: boolean;
  /** sm 20 · md 24→32 (service card) · lg 32→40 */
  padding?: CardPadding;
  /** e.g. 'article' | 'li' */
  as?: ElementType;
}

const cardVariants = cva('relative rounded-ee-lg border border-ee-line text-ee-ink shadow-ee-card', {
  variants: {
    surface: {
      white: 'bg-ee-white',
      cream: 'bg-ee-cream',
    },
    padding: {
      none: '',
      sm: 'p-5',
      md: 'p-6 lg:px-8 lg:py-7',
      lg: 'p-8 lg:p-10',
    },
    interactive: {
      true: 'transition duration-200 ease-ee hover:-translate-y-0.5 hover:shadow-ee-card-hover focus-within:-translate-y-0.5 focus-within:shadow-ee-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-within:translate-y-0',
      false: '',
    },
  },
});

/** Light surface. Resets the tone context to light, so it is safe inside bordo sections. */
export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { surface = 'white', interactive = false, padding = 'md', as: Comp = 'div', className, ...rest },
  ref,
) {
  return (
    <ToneContext.Provider value={surface}>
      <Comp
        ref={ref}
        data-tone={surface}
        className={eeCn(cardVariants({ surface, padding, interactive }), className)}
        {...rest}
      />
    </ToneContext.Provider>
  );
});
