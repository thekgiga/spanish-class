import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import * as Accordion from '@radix-ui/react-accordion';
import { CalendarDays, ChevronDown, Menu, X } from 'lucide-react';
import { eeCn } from '../primitives/eeCn';
import { Button } from '../primitives/Button';
import { Icon } from '../primitives/Icon';
import { Logo } from '../primitives/Logo';
import { Divider } from '../primitives/Divider';
import { ToneProvider } from '../layout/ToneProvider';
import { ctaHref } from '../config/ctas';
import { HEADER_CTA, MAIN_NAV, NAV_CHROME_KEYS, type NavItem } from '../config/navigation.config';
import { LanguageSwitcher } from './LanguageSwitcher';
import { isNavItemActive } from './navState';
import { useAccountLink } from './useAccountLink';

export interface MobileNavProps {
  items?: NavItem[];
  /** initial open state (stories) */
  defaultOpen?: boolean;
  className?: string;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const rowClass =
  'flex min-h-12 w-full items-center justify-between gap-4 rounded-ee-sm px-2 py-2 text-left font-ee-serif text-ee-subtitle text-ee-cream no-underline transition-colors duration-200 ease-ee hover:text-ee-champagne';

/**
 * <1024px menu: hamburger → full-height bordo drawer rendered INLINE (no portal,
 * stays inside `.ee-theme`). Focus is trapped while open, Esc / close button /
 * backdrop close it, body scroll is locked, and it closes on route change.
 */
export function MobileNav({ items = MAIN_NAV, defaultOpen = false, className }: MobileNavProps) {
  const { t } = useTranslation('common');
  const location = useLocation();
  const [open, setOpen] = useState(defaultOpen);
  const drawerId = useId();
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const account = useAccountLink();

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) window.requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  // Close on route change (pathname or hash).
  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  // Body scroll lock + initial focus.
  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== 'Tab' || !drawerRef.current) return;
    const nodes = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (n) => n.offsetParent !== null,
    );
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const activeGroup = items.find((i) => i.children?.length && isNavItemActive(i, location.pathname))?.id;

  return (
    <div className={className}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={drawerId}
        aria-label={t(NAV_CHROME_KEYS.openMenu)}
        onClick={() => setOpen(true)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-ee-sm text-ee-cream transition-colors duration-200 ease-ee hover:text-ee-champagne"
      >
        <Menu aria-hidden="true" size={26} strokeWidth={1.5} />
      </button>

      {open ? (
        <div className="fixed inset-0 z-50">
          {/* Backdrop (visible where the drawer is narrower than the screen) */}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => close()}
            className="absolute inset-0 h-full w-full cursor-default bg-ee-ink/50"
          />
          <ToneProvider tone="bordo">
            <div
              ref={drawerRef}
              id={drawerId}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              data-tone="bordo"
              onKeyDown={onKeyDown}
              className="ee-drawer ee-on-dark absolute inset-y-0 right-0 flex w-full max-w-ee-drawer flex-col overflow-y-auto bg-ee-bordo text-ee-cream shadow-ee-pop"
            >
              <div className="flex h-ee-header shrink-0 items-center justify-between gap-4 border-b border-ee-champagne/40 px-6">
                <Logo variant="horizontal" size="sm" linked linkLabel={t(NAV_CHROME_KEYS.logoAlt)} />
                <h2 id={titleId} className="sr-only">
                  {t(NAV_CHROME_KEYS.mobileMenuLabel)}
                </h2>
                <button
                  ref={closeRef}
                  type="button"
                  aria-label={t(NAV_CHROME_KEYS.closeMenu)}
                  onClick={() => close()}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-ee-sm text-ee-cream transition-colors duration-200 ease-ee hover:text-ee-champagne"
                >
                  <X aria-hidden="true" size={26} strokeWidth={1.5} />
                </button>
              </div>

              <nav aria-label={t(NAV_CHROME_KEYS.ariaLabel)} className="px-4 pt-4">
                <Accordion.Root type="single" collapsible defaultValue={activeGroup}>
                  <ul className="flex flex-col">
                    {items.map((item) => {
                      const active = isNavItemActive(item, location.pathname);
                      const label = t(item.labelKey);
                      if (!item.children?.length) {
                        return (
                          <li key={item.id} className="border-b border-ee-cream/10">
                            <Link
                              to={item.to ?? '/'}
                              aria-current={active ? 'page' : undefined}
                              onClick={() => close(false)}
                              className={eeCn(rowClass, active && 'text-ee-champagne')}
                            >
                              {label}
                            </Link>
                          </li>
                        );
                      }
                      return (
                        <li key={item.id} className="border-b border-ee-cream/10">
                          <Accordion.Item value={item.id}>
                            <Accordion.Header asChild>
                              <div>
                                <Accordion.Trigger className={eeCn('group/acc', rowClass, active && 'text-ee-champagne')}>
                                  {label}
                                  <ChevronDown
                                    aria-hidden="true"
                                    size={20}
                                    strokeWidth={1.5}
                                    className="shrink-0 transition-transform duration-200 ease-ee group-aria-expanded/acc:rotate-180"
                                  />
                                </Accordion.Trigger>
                              </div>
                            </Accordion.Header>
                            <Accordion.Content className="ee-accordion-content">
                              <ul className="flex flex-col pb-3 pl-2">
                                {item.children.map((child) => (
                                  <li key={child.id}>
                                    <Link
                                      to={child.to}
                                      onClick={() => close(false)}
                                      className="flex min-h-11 items-center gap-4 rounded-ee-sm px-2 py-2 font-ee-sans text-ee-body text-ee-cream/90 no-underline transition-colors duration-200 ease-ee hover:bg-ee-cream/10 hover:text-ee-cream"
                                    >
                                      <Icon icon={child.icon} size={22} tone="champagne" />
                                      <span>{t(child.labelKey)}</span>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </Accordion.Content>
                          </Accordion.Item>
                        </li>
                      );
                    })}
                  </ul>
                </Accordion.Root>
              </nav>

              <div className="flex flex-col gap-5 px-6 pt-8">
                <div className="flex flex-col gap-3">
                  <p className="font-ee-sans text-ee-eyebrow font-semibold uppercase text-ee-cream/75">
                    {t(NAV_CHROME_KEYS.langLabel)}
                  </p>
                  <LanguageSwitcher variant="list" />
                </div>
                {account ? (
                  <>
                    <Divider tone="gold" className="opacity-60" />
                    <Link
                      to={account.to}
                      onClick={() => close(false)}
                      className="inline-flex min-h-11 items-center self-start rounded-ee-sm font-ee-sans text-ee-body font-semibold text-ee-cream no-underline underline-offset-4 hover:underline"
                    >
                      {t(account.labelKey)}
                    </Link>
                  </>
                ) : null}
              </div>

              <div className="mt-auto px-6 pb-8 pt-8">
                <Button asChild variant="gold" shape="pill" size="lg" fullWidth leadingIcon={CalendarDays}>
                  <Link to={ctaHref(HEADER_CTA.target)} onClick={() => close(false)}>
                    {t(HEADER_CTA.labelKey)}
                  </Link>
                </Button>
              </div>
            </div>
          </ToneProvider>
        </div>
      ) : null}
    </div>
  );
}
