import * as NavigationMenu from '@radix-ui/react-navigation-menu';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { eeCn } from '../primitives/eeCn';
import { MAIN_NAV, NAV_CHROME_KEYS, type NavItem } from '../config/navigation.config';
import { NavDropdownPanel } from './NavDropdownPanel';
import { isNavItemActive, NAV_TRIGGER_IDS } from './navState';

export interface MainNavProps {
  items?: NavItem[];
  /** controlled open item id (e.g. 'services'); omit for uncontrolled (stories pass it to show a state) */
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

const itemClass =
  'group/nav inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-ee-sm px-0.5 font-ee-sans text-ee-nav font-normal text-ee-cream no-underline outline-offset-4 transition-colors duration-200 ease-ee hover:text-ee-white';

/** Label with the champagne active underline (2px, label width, 8px below the text). */
function NavLabel({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span className="relative">
      {children}
      <span
        aria-hidden="true"
        className={eeCn(
          'absolute -bottom-2 left-0 h-0.5 w-full origin-left rounded-ee-pill bg-ee-champagne transition-all duration-200 ease-ee',
          active ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0 group-hover/nav:scale-x-100 group-hover/nav:opacity-40',
        )}
      />
    </span>
  );
}

/**
 * Desktop primary navigation (Radix NavigationMenu, no shared viewport): each
 * dropdown renders INLINE under its own trigger (inside `.ee-theme`). Opens on
 * hover (120ms intent delay), click, Enter/Space/ArrowDown; Esc closes and
 * returns focus to the trigger. Items come from MAIN_NAV.
 */
export function MainNav({ items = MAIN_NAV, value, onValueChange, className }: MainNavProps) {
  const { t } = useTranslation('common');
  const { pathname } = useLocation();
  const [internal, setInternal] = useState('');
  const open = value ?? internal;
  const setOpen = (next: string) => {
    setInternal(next);
    onValueChange?.(next);
  };

  /** ArrowDown on a closed trigger opens it and moves focus to the first row. */
  const onTriggerKeyDown = (id: string) => (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowDown' || open === id) return;
    e.preventDefault();
    const item = e.currentTarget.closest('li');
    setOpen(id);
    window.requestAnimationFrame(() => item?.querySelector<HTMLElement>('.ee-dropdown a')?.focus());
  };

  return (
    <NavigationMenu.Root
      aria-label={t(NAV_CHROME_KEYS.ariaLabel)}
      delayDuration={120}
      value={open}
      onValueChange={setOpen}
      className={eeCn('relative', className)}
    >
      <NavigationMenu.List className="flex items-center gap-4 xl:gap-7 2xl:gap-10">
        {items.map((item) => {
          const active = isNavItemActive(item, pathname);
          const label = t(item.labelKey);
          if (!item.children?.length) {
            return (
              <NavigationMenu.Item key={item.id} value={item.id}>
                <NavigationMenu.Link asChild active={active}>
                  <Link to={item.to ?? '/'} aria-current={active ? 'page' : undefined} className={itemClass}>
                    <NavLabel active={active}>{label}</NavLabel>
                  </Link>
                </NavigationMenu.Link>
              </NavigationMenu.Item>
            );
          }
          return (
            <NavigationMenu.Item key={item.id} value={item.id} className="relative">
              <NavigationMenu.Trigger
                data-nav-trigger={NAV_TRIGGER_IDS[item.id] ?? item.id}
                data-active={active || undefined}
                onKeyDown={onTriggerKeyDown(item.id)}
                className={itemClass}
              >
                <NavLabel active={active}>{label}</NavLabel>
                <ChevronDown
                  aria-hidden="true"
                  size={18}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0 transition-transform duration-200 ease-ee group-aria-expanded/nav:rotate-180"
                />
              </NavigationMenu.Trigger>
              <NavigationMenu.Content className="ee-dropdown absolute left-1/2 top-full z-50 mt-ee-dropdown-gap -translate-x-1/2">
                <NavDropdownPanel items={item.children} />
              </NavigationMenu.Content>
            </NavigationMenu.Item>
          );
        })}
      </NavigationMenu.List>
    </NavigationMenu.Root>
  );
}
