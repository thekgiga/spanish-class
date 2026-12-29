import { forwardRef, type ElementType, type HTMLAttributes } from 'react';
import { eeCn } from '../primitives/eeCn';
import { gapClass, type StackGap } from './gap';

export interface ClusterProps extends HTMLAttributes<HTMLElement> {
  gap?: StackGap;
  align?: 'start' | 'center' | 'end' | 'baseline' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between';
  /** default true */
  wrap?: boolean;
  as?: ElementType;
}

const alignClass = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  baseline: 'items-baseline',
  stretch: 'items-stretch',
} as const;

const justifyClass = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
} as const;

/** Horizontal, wrapping flex row with a token gap (button groups, tag rows, meta lines). */
export const Cluster = forwardRef<HTMLElement, ClusterProps>(function Cluster(
  { gap = 'md', align = 'center', justify = 'start', wrap = true, as: Comp = 'div', className, ...rest },
  ref,
) {
  return (
    <Comp
      ref={ref}
      className={eeCn('flex', wrap && 'flex-wrap', gapClass[gap], alignClass[align], justifyClass[justify], className)}
      {...rest}
    />
  );
});
