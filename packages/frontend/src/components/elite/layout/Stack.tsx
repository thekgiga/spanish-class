import { forwardRef, type ElementType, type HTMLAttributes } from 'react';
import { eeCn } from '../primitives/eeCn';
import { gapClass, type StackGap } from './gap';

export interface StackProps extends HTMLAttributes<HTMLElement> {
  gap?: StackGap;
  align?: 'start' | 'center' | 'end' | 'stretch';
  as?: ElementType;
}

const alignClass = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
} as const;

/** Vertical flex column with a token gap. */
export const Stack = forwardRef<HTMLElement, StackProps>(function Stack(
  { gap = 'md', align = 'stretch', as: Comp = 'div', className, ...rest },
  ref,
) {
  return <Comp ref={ref} className={eeCn('flex flex-col', gapClass[gap], alignClass[align], className)} {...rest} />;
});
