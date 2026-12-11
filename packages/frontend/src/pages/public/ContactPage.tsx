import { useSearchParams } from 'react-router-dom';
import { Mail, MapPin, Instagram } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { SEOMeta } from '@/components/shared/SEOMeta';
import { MeshGradientBackground } from '@/components/marketing/MeshGradientBackground';
import { BentoCell } from '@/components/marketing/BentoCell';
import {
  MarketingPageHeader,
  VibrantSectionLabel,
  VibrantFadeUp,
  SolRule,
} from '@/components/marketing/vibrant-helpers';
import { MultiStepConsultationForm, type ServiceKey } from '@/components/marketing/consultation/MultiStepConsultationForm';

const VALID_SERVICES = new Set<ServiceKey>([
  'conversation',
  'grammar',
  'business',
  'cultural',
  'exam',
]);

function parseInterest(raw: string | null): ServiceKey | undefined {
  if (raw && VALID_SERVICES.has(raw as ServiceKey)) {
    return raw as ServiceKey;
  }
  return undefined;
}

export function ContactPage() {
  const { t } = useTranslation('about');
  const [searchParams] = useSearchParams();
  const interest = parseInterest(searchParams.get('interest'));

  return (
    <>
      <SEOMeta
        title={t('contact.seo_title')}
        description={t('contact.seo_description')}
        canonical="/contact"
        keywords={[
          'contact spanish class',
          'spanish learning support',
          'free consultation',
          'get in touch',
        ]}
        type="website"
      />

      {/* ── Page header on noche mesh ── */}
      <MeshGradientBackground variant="noche" as="header" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MarketingPageHeader
            eyebrow={t('contact.badge')}
            title={t('contact.title')}
            deck={t('contact.subtitle')}
            align="center"
            tone="dark"
          />
        </div>
      </MeshGradientBackground>

      {/* ── Form + contact info on noche mesh ── */}
      <MeshGradientBackground
        variant="noche"
        as="section"
        className="py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-12 items-start">

            {/* ── Form card ── */}
            <div className="lg:col-span-2">
              <VibrantFadeUp>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                  <MultiStepConsultationForm preselectedService={interest} />
                </div>
              </VibrantFadeUp>
            </div>

            {/* ── Contact info ── */}
            <div className="space-y-8">
              <VibrantFadeUp delay={0.15}>
                <BentoCell tone="mediterraneo" className="p-6 space-y-5">
                  <VibrantSectionLabel tone="sol">{t('contact.info_title')}</VibrantSectionLabel>
                  <SolRule />

                  {/* Email */}
                  <div className="flex items-start gap-4">
                    <span
                      className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-white/15"
                      aria-hidden="true"
                    >
                      <Mail className="w-5 h-5 text-mkt-azahar" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-mkt-sol">
                        {t('contact.info_email_label')}
                      </p>
                      <a
                        href="mailto:professor@spanishclass.com"
                        className="text-sm text-mkt-azahar/85 hover:text-mkt-sol transition-colors break-all"
                      >
                        professor@spanishclass.com
                      </a>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-start gap-4">
                    <span
                      className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-white/15"
                      aria-hidden="true"
                    >
                      <MapPin className="w-5 h-5 text-mkt-azahar" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-mkt-sol">
                        {t('contact.info_location_label')}
                      </p>
                      <p className="text-sm text-mkt-azahar/85">
                        {t('contact.info_location_value')}
                      </p>
                    </div>
                  </div>

                  {/* Instagram */}
                  <div className="flex items-start gap-4">
                    <span
                      className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-white/15"
                      aria-hidden="true"
                    >
                      <Instagram className="w-5 h-5 text-mkt-azahar" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-mkt-sol">
                        {t('contact.info_instagram_label')}
                      </p>
                      <a
                        href="https://www.instagram.com/elite.education.rs/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-mkt-azahar/85 hover:text-mkt-fiesta transition-colors"
                      >
                        @elite.education.rs
                      </a>
                    </div>
                  </div>
                </BentoCell>
              </VibrantFadeUp>
            </div>
          </div>
        </div>
      </MeshGradientBackground>
    </>
  );
}
