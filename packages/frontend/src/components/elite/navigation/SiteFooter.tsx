import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUp, CalendarDays, type LucideIcon } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { eeCn } from '../primitives/eeCn';
import { Button } from '../primitives/Button';
import { Divider } from '../primitives/Divider';
import { Eyebrow } from '../primitives/Eyebrow';
import { Icon } from '../primitives/Icon';
import { Logo } from '../primitives/Logo';
import { Text } from '../primitives/Text';
import { Container } from '../layout/Container';
import { Section } from '../layout/Section';
import { ctaHref } from '../config/ctas';
import {
  FOOTER_CONTACT,
  FOOTER_KEYS,
  FOOTER_LEGAL,
  FOOTER_NAV,
  HEADER_CTA,
  NAV_CHROME_KEYS,
  type FooterColumn,
  type FooterLink,
} from '../config/navigation.config';
import { LanguageSwitcher } from './LanguageSwitcher';

export interface FooterSocialLink {
  id: string;
  /** accessible name, e.g. 'common:ee.footer.social.instagram' */
  labelKey: string;
  href: string;
  icon: LucideIcon;
}

export interface SiteFooterProps {
  columns?: FooterColumn[];
  /** Rendered only when non-empty (no real URLs yet → nothing renders, the slot stays). */
  socialLinks?: FooterSocialLink[];
  className?: string;
}

const PLACEHOLDER = /^PLACEHOLDER_/;

const linkClass =
  'inline-flex min-h-8 items-center rounded-ee-sm font-ee-sans text-ee-body text-ee-cream/85 no-underline underline-offset-4 transition-colors duration-200 ease-ee hover:text-ee-cream hover:underline';

function FooterLinkItem({ link }: { link: FooterLink }) {
  const { t } = useTranslation('common');
  if (!link.to) {
    return <span className="inline-flex min-h-8 items-center font-ee-sans text-ee-body text-ee-cream/60">{t(link.labelKey)}</span>;
  }
  return (
    <Link to={link.to} className={linkClass}>
      {t(link.labelKey)}
    </Link>
  );
}

/**
 * Site footer (no mock — extrapolated from the header/banner system): bordo-deep
 * band, champagne hairline, logo + blurb + CTA, link columns from FOOTER_NAV,
 * contact block from FOOTER_CONTACT, language list, legal line, back to top.
 */
export function SiteFooter({ columns = FOOTER_NAV, socialLinks = [], className }: SiteFooterProps) {
  const { t } = useTranslation('common');
  const reduced = useReducedMotion();
  const year = new Date().getFullYear();

  const backToTop = () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    document.getElementById('main-content')?.focus({ preventScroll: true });
  };

  return (
    <Section
      as="footer"
      tone="bordo-deep"
      spacing="none"
      aria-label={t(FOOTER_KEYS.ariaLabel)}
      className={eeCn('border-t border-ee-champagne/50', className)}
    >
      <Container className="pb-10 pt-16 lg:pb-12 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="flex flex-col items-start gap-6 lg:col-span-4">
            <Logo variant="horizontal" size="md" linked linkLabel={t(NAV_CHROME_KEYS.logoAlt)} />
            <Text variant="body" tone="on-dark-muted" className="max-w-sm">
              {t(FOOTER_KEYS.blurb)}
            </Text>
            <Button asChild variant="gold" shape="pill" size="md" leadingIcon={CalendarDays}>
              <Link to={ctaHref(HEADER_CTA.target)}>{t(FOOTER_KEYS.cta)}</Link>
            </Button>
            {socialLinks.length ? (
              <div className="flex flex-col gap-3">
                <p className="sr-only">{t(FOOTER_KEYS.socialLabel)}</p>
                <ul className="flex gap-2">
                  {socialLinks.map((s) => (
                    <li key={s.id}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t(s.labelKey)}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-ee-pill border border-ee-cream/30 text-ee-cream transition-colors duration-200 ease-ee hover:border-ee-champagne hover:text-ee-champagne"
                      >
                        <Icon icon={s.icon} size={18} tone="inherit" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {/* Link columns */}
          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4 lg:gap-8">
            {columns.map((col) => (
              <nav key={col.id} aria-labelledby={`ee-footer-${col.id}`} className="flex flex-col gap-4">
                <Eyebrow as="h2" id={`ee-footer-${col.id}`} tone="champagne">
                  {t(col.headingKey)}
                </Eyebrow>
                <ul className="flex flex-col gap-1">
                  {col.links.map((link) => (
                    <li key={link.id}>
                      <FooterLinkItem link={link} />
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            {/* Contact */}
            <div className="flex flex-col gap-4">
              <Eyebrow as="h2" tone="champagne">
                {t(FOOTER_KEYS.contactHeading)}
              </Eyebrow>
              <dl className="flex flex-col gap-3">
                {FOOTER_CONTACT.map((c) => {
                  const value = t(c.valueKey);
                  const placeholder = PLACEHOLDER.test(value);
                  return (
                    <div key={c.id} className="flex flex-col">
                      <dt className="font-ee-sans text-ee-small text-ee-cream/60">{t(c.labelKey)}</dt>
                      <dd data-placeholder={placeholder || undefined} className="font-ee-sans text-ee-body text-ee-cream/90">
                        {c.hrefPrefix && !placeholder ? (
                          <a href={`${c.hrefPrefix}${value.replace(/\s+/g, '')}`} className={linkClass}>
                            {value}
                          </a>
                        ) : (
                          value
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </div>
        </div>

        <Divider tone="gold" className="mb-8 mt-14 opacity-40 lg:mt-20" />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
            <Text variant="small" tone="on-dark-muted">
              {t(FOOTER_KEYS.legal, { year })}
            </Text>
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {FOOTER_LEGAL.map((l) => (
                <li key={l.id} className="text-ee-small">
                  {l.to ? (
                    <Link to={l.to} className="text-ee-cream/75 no-underline hover:text-ee-cream hover:underline">
                      {t(l.labelKey)}
                    </Link>
                  ) : (
                    <span className="text-ee-cream/60">{t(l.labelKey)}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <LanguageSwitcher variant="list" />
            <button
              type="button"
              onClick={backToTop}
              className="inline-flex min-h-11 items-center gap-2 rounded-ee-pill px-3 font-ee-sans text-ee-small font-semibold text-ee-cream/85 transition-colors duration-200 ease-ee hover:text-ee-champagne"
            >
              <ArrowUp aria-hidden="true" size={18} strokeWidth={1.5} />
              {t(FOOTER_KEYS.backToTop)}
            </button>
          </div>
        </div>
      </Container>
    </Section>
  );
}
