import { useAuthStore } from '@/stores/auth';

/** Dashboard link label for signed-in users (existing app key; no `ee.*` equivalent yet). */
export const DASHBOARD_LINK_KEY = 'common:ee.nav.dashboard';

/**
 * Account link: the dashboard for signed-in users. Guests get `null` — the public
 * site deliberately shows no login link (LOGIN_LINK stays in the config for reuse).
 */
export function useAccountLink(): { to: string; labelKey: string } | null {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAdmin = useAuthStore((s) => Boolean(s.user?.isAdmin));
  if (!isAuthenticated) return null;
  return { to: isAdmin ? '/admin' : '/dashboard', labelKey: DASHBOARD_LINK_KEY };
}
