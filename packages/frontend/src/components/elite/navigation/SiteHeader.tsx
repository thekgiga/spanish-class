import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarDays } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { eeCn } from '../primitives/eeCn';
import { Button } from '../primitives/Button';
import { Logo } from '../primitives/Logo';
import { ToneProvider } from '../layout/ToneProvider';
import { ctaHref } from '../config/ctas';
import { HEADER_CTA, MAIN_NAV, NAV_CHROME_KEYS, type NavItem } from '../config/navigation.config';
import { MainNav } from './MainNav';
import { MobileNav } from './MobileNav';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useScrolledPast } from './navState';
import { useAccountLink } from './useAccountLink';

export interface SiteHeaderProps {
  items?: NavItem[];
  /** force the compact (scrolled) state — stories / tests */
  compact?: boolean;
  /** controlled open dropdown id ('services' | 'guide') — stories */
  openMenu?: string;
  className?: string;
}

/**
 * Sticky bordo-deep header with champagne hairline (mock §1.2 A–A4).
 * 88px, compacting to 72px + shadow after ~80px of scroll (static under reduced motion).
 * ≥1024: Logo · MainNav · SR·EN·ES / Prijava · gold pill CTA. <1024: logo · CTA icon · MobileNav.
 * Full horizontal lockup from 1536px; monogram-only between 1024 and 1535 so the row fits.
 */
export function SiteHeader({ items = MAIN_NAV, compact: forceCompact, openMenu, className }: SiteHeaderProps) {
  const { t } = useTranslation('common');
  const scrolled = useScrolledPast(80);
  const reduced = useReducedMotion();
  const compact = forceCompact ?? scrolled;
  const account = useAccountLink();
  const ctaLabel = t(HEADER_CTA.labelKey);
  const ctaTo = ctaHref(HEADER_CTA.target);
  const logoLabel = t(NAV_CHROME_KEYS.logoAlt);

  return (
    <ToneProvider tone="bordo-deep">
      <header
        data-tone="bordo-deep"
        data-compact={compact || undefined}
        className={eeCn(
          'ee-on-dark ee-header-bar sticky top-0 z-40 text-ee-cream',
          !reduced && 'transition-shadow duration-200 ease-ee',
          className,
        )}
      >
        <div
          className={eeCn(
            'mx-auto flex max-w-screen-2xl items-center gap-4 px-6 md:px-10 xl:pl-ee-edge xl:pr-ee-header-end',
            compact ? 'h-ee-header-compact' : 'h-ee-header',
            !reduced && 'transition-all duration-200 ease-ee',
          )}
        >
          {/* Logo: horizontal (mobile sm / ≥1536 lg) · monogram (1024–1535) */}
          <Logo
            variant="horizontal"
            size="sm"
            linked
            linkLabel={logoLabel}
            className="lg:hidden"
          />
          <Logo
            variant="monogram"
            size={compact ? 'md' : 'lg'}
            linked
            linkLabel={logoLabel}
            className="hidden lg:inline-flex 2xl:hidden"
          />
          <Logo
            variant="horizontal"
            size={compact ? 'md' : 'lg'}
            linked
            linkLabel={logoLabel}
            className="hidden 2xl:inline-flex"
          />

          <MainNav
            items={items}
            className="ml-auto hidden lg:block"
            value={openMenu}
          />

          <div className="ml-auto hidden flex-col items-start lg:ml-4 lg:flex">
            <LanguageSwitcher variant="compact" className="-ml-1" />
            {account ? (
              <Link
                to={account.to}
                className="rounded-ee-sm text-ee-utility font-semibold text-ee-cream/85 no-underline underline-offset-4 transition-colors duration-200 ease-ee hover:text-ee-cream hover:underline"
              >
                {t(account.labelKey)}
              </Link>
            ) : null}
          </div>

          {/* CTA: full pill ≥768, icon-only below */}
          <Button asChild variant="gold" shape="pill" size="md" leadingIcon={CalendarDays} className="ml-auto hidden md:inline-flex lg:ml-4">
            <Link to={ctaTo}>{ctaLabel}</Link>
          </Button>
          <Button asChild variant="gold" shape="pill" size="md" className="ml-auto h-11 w-11 px-0 md:hidden">
            <Link to={ctaTo} aria-label={ctaLabel}>
              <CalendarDays aria-hidden="true" size={20} strokeWidth={1.75} />
            </Link>
          </Button>

          <MobileNav items={items} className="lg:hidden" />
        </div>
      </header>
    </ToneProvider>
  );
}
