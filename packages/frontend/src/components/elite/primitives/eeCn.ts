import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * `cn` for the Elite library. The default tailwind-merge config does not know
 * the custom `ee-*` scales, so e.g. `text-ee-body` (font-size) and
 * `text-ee-ink` (color) would be treated as the same group and one would be
 * silently dropped. Always use `eeCn` (not `@/lib/utils` `cn`) inside
 * components/elite.
 */
const twMergeEe = extendTailwindMerge({
  extend: {
    theme: {
      spacing: [
        'ee-edge', 'ee-rule', 'ee-nudge', 'ee-control-md', 'ee-control-lg',
        'ee-hero', 'ee-hero-compact', 'ee-hero-inset', 'ee-banner-art',
        'ee-header', 'ee-header-compact', 'ee-header-end',
        'ee-monogram', 'ee-monogram-compact', 'ee-monogram-sm', 'ee-monogram-lg',
        'ee-dropdown-label', 'ee-dropdown-gap', 'ee-drawer',
        'ee-sticky', 'ee-aside',
      ],
    },
    classGroups: {
      'font-size': [
        {
          text: [
            'ee-display-xl',
            'ee-display-lg',
            'ee-display-md',
            'ee-title',
            'ee-subtitle',
            'ee-lead',
            'ee-body',
            'ee-compact',
            'ee-small',
            'ee-eyebrow',
            'ee-nav',
            'ee-button',
            'ee-button-lg',
            'ee-numeral',
            'ee-wordmark',
            'ee-wordmark-sm',
            'ee-tagline',
            'ee-menu',
            'ee-utility',
            'ee-prose',
          ],
        },
      ],
      shadow: [{ shadow: ['ee-card', 'ee-card-hover', 'ee-pop', 'ee-cta'] }],
      rounded: [{ rounded: ['ee-sm', 'ee-md', 'ee-lg', 'ee-pill'] }],
      'max-w': [{ 'max-w': ['ee-container', 'ee-narrow', 'ee-wide', 'ee-hero-copy', 'ee-prose'] }],
      'border-w': [{ border: ['ee'] }],
      ease: [{ ease: ['ee'] }],
    },
  },
});

export function eeCn(...inputs: ClassValue[]): string {
  return twMergeEe(clsx(inputs));
}
