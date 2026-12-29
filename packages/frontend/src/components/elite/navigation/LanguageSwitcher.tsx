import { useTranslation } from 'react-i18next';
import { Fragment } from 'react';
import { useI18nStore } from '@/stores/i18n';
import { eeCn } from '../primitives/eeCn';
import { useTone } from '../layout/toneContext';
import { LANGUAGES, NAV_CHROME_KEYS, type EliteLanguage } from '../config/navigation.config';

export interface LanguageSwitcherProps {
  /** compact = "SR · EN · ES" (header) · list = native names (mobile menu, footer) */
  variant?: 'compact' | 'list';
  /** called after the language changed (e.g. close a menu) */
  onChange?: (code: EliteLanguage) => void;
  className?: string;
}

function toElite(lang: string | undefined): EliteLanguage {
  const base = (lang ?? 'en').slice(0, 2);
  return base === 'sr' || base === 'es' ? base : 'en';
}

/**
 * SR / EN / ES switch. Uses the app's existing mechanism — `i18n.changeLanguage`
 * (persisted by the i18next localStorage detector, key `i18nextLng`) plus the
 * `useI18nStore` locale — exactly like `useLanguageDetection`.
 */
export function LanguageSwitcher({ variant = 'compact', onChange, className }: LanguageSwitcherProps) {
  const { t, i18n } = useTranslation('common');
  const setLocale = useI18nStore((s) => s.setLocale);
  const { isDark } = useTone();
  const current = toElite(i18n.resolvedLanguage ?? i18n.language);

  const select = (code: EliteLanguage) => {
    if (code !== current) {
      void i18n.changeLanguage(code);
      setLocale(code);
    }
    onChange?.(code);
  };

  if (variant === 'compact') {
    return (
      <div
        role="group"
        aria-label={t(NAV_CHROME_KEYS.langSwitcherAria)}
        className={eeCn('flex items-center font-ee-sans', className)}
      >
        {LANGUAGES.map((lang, i) => {
          const active = lang.code === current;
          return (
            <Fragment key={lang.code}>
              {i > 0 ? (
                <span aria-hidden="true" className={isDark ? 'px-0.5 text-ee-cream/50' : 'px-0.5 text-ee-ink-muted'}>
                  ·
                </span>
              ) : null}
              <button
                type="button"
                lang={lang.code}
                aria-label={t(lang.ariaKey)}
                aria-current={active ? 'true' : undefined}
                onClick={() => select(lang.code)}
                className={`rounded-ee-sm px-1 py-0.5 text-ee-utility font-semibold transition-colors duration-200 ease-ee ${
                  isDark
                    ? active
                      ? 'text-ee-champagne'
                      : 'text-ee-cream/75 hover:text-ee-cream'
                    : active
                      ? 'text-ee-bordo'
                      : 'text-ee-ink-muted hover:text-ee-ink'
                }`}
              >
                {t(lang.shortKey)}
              </button>
            </Fragment>
          );
        })}
      </div>
    );
  }

  return (
    <div role="group" aria-label={t(NAV_CHROME_KEYS.langSwitcherAria)} className={eeCn('font-ee-sans', className)}>
      <ul className="flex flex-wrap gap-2">
        {LANGUAGES.map((lang) => {
          const active = lang.code === current;
          return (
            <li key={lang.code}>
              <button
                type="button"
                lang={lang.code}
                aria-label={t(lang.ariaKey)}
                aria-current={active ? 'true' : undefined}
                onClick={() => select(lang.code)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-ee-pill border px-4 text-ee-small transition-colors duration-200 ease-ee ${
                  isDark
                    ? active
                      ? 'border-ee-champagne bg-ee-champagne/10 text-ee-champagne'
                      : 'border-ee-cream/30 text-ee-cream/85 hover:border-ee-cream/70 hover:text-ee-cream'
                    : active
                      ? 'border-ee-bordo bg-ee-bordo-tint text-ee-bordo'
                      : 'border-ee-line text-ee-ink-muted hover:border-ee-bordo/40 hover:text-ee-ink'
                }`}
              >
                <span className="font-semibold">{t(lang.shortKey)}</span>
                <span>{t(lang.nameKey)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
