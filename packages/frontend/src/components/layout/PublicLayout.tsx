import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { SiteHeader, SiteFooter, NAV_CHROME_KEYS } from '@/components/elite';
import { pageTransition } from '@/lib/motion';
// Bricolage Grotesque Variable — legacy Vibrant pages (removed in P8 cleanup)
import '@fontsource-variable/bricolage-grotesque';
// Elite Education fonts — ship only with public routes (code-split)
import '@fontsource-variable/source-serif-4/opsz.css';
import '@fontsource-variable/source-serif-4/opsz-italic.css';
import '@fontsource-variable/source-sans-3/wght.css';

/** How long to wait for a hash target to mount (page transition + lazy content). */
const HASH_WAIT_MS = 1500;

/**
 * Route-change scrolling: top of the page on a new pathname, or the element
 * named by `location.hash` (e.g. /services#kampovi). Targets clear the sticky
 * header via the `[id] { scroll-margin-top }` rule in elite.tokens.css.
 */
function useRouteScroll(reduced: boolean) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    let id: string;
    try {
      id = decodeURIComponent(hash.slice(1));
    } catch {
      id = hash.slice(1);
    }
    const started = performance.now();
    let frame = 0;
    const tryScroll = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        return;
      }
      if (performance.now() - started < HASH_WAIT_MS) frame = window.requestAnimationFrame(tryScroll);
    };
    tryScroll();
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash, reduced]);
}

export function PublicLayout() {
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const { t } = useTranslation('common');
  useRouteScroll(Boolean(prefersReduced));

  return (
    <div className="mkt-theme ee-theme flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only rounded-ee-sm bg-ee-champagne px-5 py-2 font-ee-sans text-ee-small font-semibold text-ee-bordo-deep shadow-ee-pop focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
      >
        {t(NAV_CHROME_KEYS.skipToContent)}
      </a>
      <SiteHeader />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={location.pathname}
          id="main-content"
          className="flex-1 outline-none"
          tabIndex={-1}
          variants={prefersReduced ? undefined : pageTransition}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <SiteFooter />
    </div>
  );
}
