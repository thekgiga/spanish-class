export type StackGap = 'none' | '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

/** Shared gap scale for Stack and Cluster (px): 2xs 4 · xs 8 · sm 12 · md 16 · lg 24 · xl 32 · 2xl 48 */
export const gapClass: Record<StackGap, string> = {
  none: 'gap-0',
  '2xs': 'gap-1',
  xs: 'gap-2',
  sm: 'gap-3',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
  '2xl': 'gap-12',
};

