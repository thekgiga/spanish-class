/**
 * Consultation request flow ("Zakažite konsultaciju" → /contact).
 * Options, i18n keys and the `?service=<id>` preselect helper shared by
 * ConsultationForm / ContactSection. Service options come from SERVICES, so a
 * new service automatically appears in the form.
 */
import type { LucideIcon } from 'lucide-react';
import { Briefcase, FileCheck2, GraduationCap, Plane, Sprout } from 'lucide-react';
import { SERVICES, type ServiceId } from './services.config';

export type ConsultationGoal = 'travel_culture' | 'study_spain' | 'exam_prep' | 'career' | 'personal_growth';
export type ConsultationIntensity = 'basic' | 'intensive';

export interface ConsultationOption<T extends string> {
  value: T;
  labelKey: string;
  icon?: LucideIcon;
}

/** Step 1 (multi select). Labels reuse the existing `about:consultation.goals.*` keys. */
export const CONSULTATION_GOALS: readonly ConsultationOption<ConsultationGoal>[] = [
  { value: 'travel_culture', labelKey: 'about:consultation.goals.travel_culture', icon: Plane },
  { value: 'study_spain', labelKey: 'about:consultation.goals.study_spain', icon: GraduationCap },
  { value: 'exam_prep', labelKey: 'about:consultation.goals.exam_prep', icon: FileCheck2 },
  { value: 'career', labelKey: 'about:consultation.goals.career', icon: Briefcase },
  { value: 'personal_growth', labelKey: 'about:consultation.goals.personal_growth', icon: Sprout },
];

/** Step 2 (single select) — the Elite services, labelled like the Usluge dropdown. */
export const CONSULTATION_SERVICES: readonly ConsultationOption<ServiceId>[] = SERVICES.map((s) => ({
  value: s.id,
  labelKey: s.i18n.navLabel,
  icon: s.icon,
}));

export const CONSULTATION_INTENSITIES: readonly ConsultationOption<ConsultationIntensity>[] = [
  { value: 'basic', labelKey: 'about:consultation.intensity.basic' },
  { value: 'intensive', labelKey: 'about:consultation.intensity.intensive' },
];

/** Query param read by ConsultationForm to preselect a service: `/contact?service=spanski`. */
export const CONSULTATION_SERVICE_PARAM = 'service';

export function parseConsultationService(raw: string | null | undefined): ServiceId | undefined {
  return SERVICES.find((s) => s.id === raw)?.id;
}

/** Link to the form with a service preselected. */
export function consultationHref(service?: ServiceId): string {
  return service ? `/contact?${CONSULTATION_SERVICE_PARAM}=${service}` : '/contact';
}

/** Copy keys. Existing `about:consultation.*` keys are reused; new ones live under `about:ee.contact.*`. */
export const CONSULTATION_KEYS = {
  formLabel: 'about:ee.contact.form.ariaLabel',
  progressLabel: 'about:ee.contact.form.progressLabel',
  stepCounter: 'about:ee.contact.form.stepCounter', // {{current}} {{total}}
  steps: [
    { short: 'about:ee.contact.form.steps.goals', title: 'about:consultation.step1.title', subtitle: 'about:consultation.step1.subtitle' },
    { short: 'about:ee.contact.form.steps.service', title: 'about:consultation.step2.title', subtitle: 'about:consultation.step2.subtitle' },
    { short: 'about:ee.contact.form.steps.contact', title: 'about:consultation.step3.title', subtitle: 'about:consultation.step3.subtitle' },
  ],
  paceLabel: 'about:ee.contact.form.paceLabel',
  requiredNote: 'about:ee.contact.form.requiredNote',
  messageHint: 'about:ee.contact.form.messageHint', // {{max}}
  fields: {
    name: 'about:consultation.fields.name',
    email: 'about:consultation.fields.email',
    message: 'about:consultation.fields.message',
    consent: 'about:consultation.fields.consent',
  },
  validation: {
    goals: 'about:consultation.validation.goals_required',
    service: 'about:consultation.validation.service_required',
    name: 'about:consultation.validation.name_required',
    emailRequired: 'about:consultation.validation.email_required',
    emailInvalid: 'about:consultation.validation.email_invalid',
    consent: 'about:consultation.validation.consent_required',
  },
  buttons: {
    next: 'about:consultation.buttons.next',
    back: 'about:consultation.buttons.back',
    submit: 'about:consultation.buttons.submit',
    submitting: 'about:consultation.buttons.submitting',
  },
  error: { title: 'about:ee.contact.form.error.title', body: 'about:ee.contact.form.error.body' },
  success: {
    title: 'about:consultation.success.title',
    message: 'about:consultation.success.message',
    cta: 'about:consultation.success.cta',
  },
} as const;

/** Contact page copy (`about:ee.contact.*`). */
export const CONTACT_PAGE_KEYS = {
  seo: { title: 'about:ee.contact.seo.title', description: 'about:ee.contact.seo.description' },
  hero: {
    eyebrow: 'about:ee.contact.hero.eyebrow',
    title: 'about:ee.contact.hero.title',
    lead: 'about:ee.contact.hero.lead',
    imageAlt: 'home:ee.hero.imageAlt',
  },
  sectionLabel: 'about:ee.contact.sectionLabel',
  aside: {
    title: 'about:contact.info_title',
    reassuranceTitle: 'about:ee.contact.aside.reassuranceTitle',
    reassurance: 'about:ee.contact.aside.reassurance', // string[]
  },
  faqBanner: {
    eyebrow: 'about:ee.contact.faqBanner.eyebrow',
    title: 'about:ee.contact.faqBanner.title',
    button: 'about:ee.contact.faqBanner.button',
  },
} as const;
