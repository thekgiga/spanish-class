import { Link, type To } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { eeCn } from './eeCn';
import { Divider } from './Divider';
import { useTone } from '../layout/toneContext';

export type LogoTone = 'on-dark' | 'on-light';
export type LogoVariant = 'full' | 'horizontal' | 'monogram';
/** horizontal / monogram sizes: lg 62px monogram (header) · md 50px (compact header) · sm 40px (mobile) · xl 88px (footer) */
export type LogoSize = 'sm' | 'md' | 'lg' | 'xl';

export interface LogoProps {
  /**
   * full = approved artwork (stacked lockup, 1278×569) ·
   * horizontal = monogram | gold divider | text wordmark over tagline (header, as in the mock) ·
   * monogram = "EE" mark only
   */
  variant?: LogoVariant;
  /** default from tone context */
  tone?: LogoTone;
  /** variant="full" only: rendered height in px; width keeps the artwork aspect. Default 56 */
  height?: number;
  /** horizontal / monogram only. Default lg */
  size?: LogoSize;
  /** horizontal only: hide the tagline line (e.g. mobile header) */
  hideTagline?: boolean;
  /** horizontal only: wordmark text. Default t('common:ee.wordmark') */
  wordmark?: string;
  /** horizontal only: tagline text. Default t('common:ee.tagline') */
  tagline?: string;
  /** wrap in a router link (default target "/") */
  linked?: boolean;
  to?: To;
  /** img alt for full/monogram (brand name — not translated). Ignored for horizontal (the text is the name) */
  alt?: string;
  /** accessible label for the link, e.g. t('common:ee.logoAlt') */
  linkLabel?: string;
  className?: string;
}

const FULL_SRC: Record<LogoTone, string> = {
  'on-dark': '/imgs/elite/logo/logo-full-on-dark.svg',
  'on-light': '/imgs/elite/logo/logo-full.svg',
};
/** viewBox-cropped copies of the approved artwork (paths untouched). */
const MONOGRAM_SRC: Record<LogoTone, string> = {
  'on-dark': '/imgs/elite/logo/logo-monogram-on-dark.svg',
  'on-light': '/imgs/elite/logo/logo-monogram.svg',
};
const FULL_ASPECT = 1278 / 569;
const MONOGRAM_W = 412;
const MONOGRAM_H = 528;
const MONOGRAM_PX: Record<LogoSize, number> = { sm: 40, md: 50, lg: 62, xl: 88 };

const monogramH: Record<LogoSize, string> = {
  sm: 'h-ee-monogram-sm',
  md: 'h-ee-monogram-compact',
  lg: 'h-ee-monogram',
  xl: 'h-ee-monogram-lg',
};
const lockupGap: Record<LogoSize, string> = { sm: 'gap-3', md: 'gap-4', lg: 'gap-6', xl: 'gap-6' };
const dividerH: Record<LogoSize, string> = { sm: 'h-8', md: 'h-10', lg: 'h-12', xl: 'h-16' };
// Size + color are kept in plain strings (not eeCn): tailwind-merge does not know
// the ee-wordmark/ee-tagline font sizes and would drop them next to a text color.
const wordmarkClass: Record<LogoSize, string> = {
  sm: 'text-ee-wordmark-sm',
  md: 'text-ee-title',
  lg: 'text-ee-wordmark',
  xl: 'text-ee-wordmark',
};

/** Client-approved logo artwork (SVG as <img>) or the horizontal header lockup. */
export function Logo({
  variant = 'full',
  tone,
  height = 56,
  size = 'lg',
  hideTagline = false,
  wordmark,
  tagline,
  linked = false,
  to = '/',
  alt = 'Elite Education',
  linkLabel,
  className,
}: LogoProps) {
  const { t } = useTranslation('common');
  const { isDark } = useTone();
  const resolved = tone ?? (isDark ? 'on-dark' : 'on-light');
  const onDark = resolved === 'on-dark';

  let content: JSX.Element;
  if (variant === 'full') {
    content = (
      <img
        src={FULL_SRC[resolved]}
        alt={alt}
        width={Math.round(height * FULL_ASPECT)}
        height={height}
        decoding="async"
        className={eeCn('block', !linked && className)}
      />
    );
  } else {
    const px = MONOGRAM_PX[size];
    const mark = (
      <img
        src={MONOGRAM_SRC[resolved]}
        alt={variant === 'monogram' ? alt : ''}
        width={Math.round((px * MONOGRAM_W) / MONOGRAM_H)}
        height={px}
        decoding="async"
        className={eeCn('block w-auto shrink-0 transition-all duration-200 ease-ee', monogramH[size])}
      />
    );
    if (variant === 'monogram') {
      content = linked ? mark : <span className={eeCn('inline-flex', className)}>{mark}</span>;
    } else {
      const textColor = onDark ? 'text-ee-cream' : 'text-ee-ink';
      const taglineColor = onDark ? 'text-ee-cream/85' : 'text-ee-ink-muted';
      content = (
        <span className={eeCn('inline-flex items-center', lockupGap[size], !linked && className)}>
          {mark}
          <Divider orientation="vertical" tone={onDark ? 'gold' : 'bordo'} className={dividerH[size]} />
          <span className="flex flex-col">
            <span className={`whitespace-nowrap font-ee-serif font-normal uppercase ${wordmarkClass[size]} ${textColor}`}>
              {wordmark ?? t('ee.wordmark')}
            </span>
            {!hideTagline && size !== 'sm' ? (
              <span className={`mt-1.5 whitespace-nowrap font-ee-sans font-normal uppercase text-ee-tagline ${taglineColor}`}>
                {tagline ?? t('ee.tagline')}
              </span>
            ) : null}
          </span>
        </span>
      );
    }
  }

  if (!linked) return content;
  return (
    <Link to={to} aria-label={linkLabel} className={eeCn('inline-flex shrink-0 rounded-ee-sm', className)}>
      {content}
    </Link>
  );
}
