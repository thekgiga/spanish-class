import { useEffect, useState } from 'react';
import type { NavItem } from '../config/navigation.config';

/** `data-nav-trigger` values — contract with scripts/uiux/compare-homepage-mock.mjs. */
export const NAV_TRIGGER_IDS: Partial<Record<NavItem['id'], string>> = {
  services: 'usluge',
  guide: 'elite-guide',
};

/** Extra path prefixes that mark a top-level item active (besides its own `to`). */
const ACTIVE_PREFIXES: Partial<Record<NavItem['id'], string[]>> = {
  services: ['/services'],
  guide: ['/elite-guide', '/faq'],
};

function stripHash(to: string): string {
  return to.split('#')[0] || '/';
}

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** Active state for a top-level nav item (Usluge on /services*, Elite Guide on /elite-guide* and /faq). */
export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (!item.to) return false;
  const base = stripHash(item.to);
  if (item.end) return pathname === base;
  const prefixes = ACTIVE_PREFIXES[item.id] ?? [base];
  return prefixes.some((p) => matchesPrefix(pathname, p));
}

/** True once the window has scrolled past `threshold` px (passive listener, rAF-throttled). */
export function useScrolledPast(threshold = 80): boolean {
  const [past, setPast] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setPast(window.scrollY > threshold);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [threshold]);
  return past;
}
