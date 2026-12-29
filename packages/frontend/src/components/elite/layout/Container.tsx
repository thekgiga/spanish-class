import { forwardRef, type ElementType, type HTMLAttributes } from 'react';
import { eeCn } from '../primitives/eeCn';

export type ContainerSize = 'default' | 'narrow' | 'wide';

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  /** default 1360px · narrow 960px · wide 1440px (content width, padding excluded) */
  size?: ContainerSize;
  as?: ElementType;
}

const sizeClass: Record<ContainerSize, string> = {
  default: 'max-w-ee-container',
  narrow: 'max-w-ee-narrow',
  wide: 'max-w-ee-wide',
};

/**
 * Centered content column. `box-content` makes max-width the CONTENT width, so
 * at 1536px the default size gives 88 + 1360 + 88 exactly as in the mock.
 * Side padding: 24 (mobile) / 40 (≥768) / 88 (≥1280).
 * Note: block-level, auto width — do not put it directly inside a flex ROW.
 */
export const Container = forwardRef<HTMLElement, ContainerProps>(function Container(
  { size = 'default', as: Comp = 'div', className, ...rest },
  ref,
) {
  return (
    <Comp
      ref={ref}
      className={eeCn('mx-auto box-content px-6 md:px-10 xl:px-ee-edge', sizeClass[size], className)}
      {...rest}
    />
  );
});
