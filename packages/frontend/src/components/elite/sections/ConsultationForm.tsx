import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { eeCn } from '../primitives/eeCn';
import { Button } from '../primitives/Button';
import { Eyebrow } from '../primitives/Eyebrow';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';
import { Field } from '../primitives/forms/Field';
import { TextInput, TextArea } from '../primitives/forms/controls';
import { Checkbox } from '../primitives/forms/Checkbox';
import { ChoiceCardGroup } from '../primitives/forms/ChoiceCard';
import { FormAlert, FormProgress } from '../primitives/forms/FormProgress';
import { ELITE_NAMESPACES, ctaHref } from '../config/ctas';
import type { ServiceId } from '../config/services.config';
import { submitConsultation, type ConsultationFormData } from './consultationSubmit';
import {
  CONSULTATION_GOALS,
  CONSULTATION_INTENSITIES,
  CONSULTATION_KEYS as K,
  CONSULTATION_SERVICES,
  CONSULTATION_SERVICE_PARAM,
  parseConsultationService,
  type ConsultationGoal,
  type ConsultationIntensity,
} from '../config/consultation.config';

/* Schema — identical rules to the legacy form. */
const schema = z.object({
  goals: z.array(z.string()).min(1),
  service: z.string().min(1),
  intensity: z.enum(['basic', 'intensive']).default('basic'),
  name: z.string().min(1),
  email: z.string().min(1).email(),
  message: z.string().max(500).optional().default(''),
  consent: z.literal(true, { errorMap: () => ({ message: 'required' }) }),
});

const STEP_FIELDS: Array<Array<keyof ConsultationFormData>> = [['goals'], ['service'], ['name', 'email', 'consent']];
const MAX_MESSAGE = 500;

export interface ConsultationFormProps {
  /** preselect a service and start on step 2; default: read `?service=<id>` from the URL */
  preselectedService?: ServiceId;
  /** submission adapter (default `submitConsultation`); reject to show the inline error */
  onSubmit?: (data: ConsultationFormData) => Promise<void>;
  /** level of the step / success headings (default 2) */
  headingLevel?: 2 | 3;
  className?: string;
}

/**
 * Three-step consultation request (goals → service → contact) on a light
 * surface. Per-step validation, focus moves to the step heading, inline submit
 * error with retry, disabled fieldset + spinner while sending, success panel.
 */
export function ConsultationForm({ preselectedService, onSubmit = submitConsultation, headingLevel = 2, className }: ConsultationFormProps) {
  const { t } = useTranslation(ELITE_NAMESPACES);
  const reduceMotion = useReducedMotion();
  const [searchParams] = useSearchParams();
  const initialService = preselectedService ?? parseConsultationService(searchParams.get(CONSULTATION_SERVICE_PARAM));

  const baseId = useId();
  const headingIds = [0, 1, 2].map((i) => `${baseId}-step-${i}`);
  const successId = `${baseId}-success`;

  const [step, setStep] = useState(initialService ? 1 : 0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  // Last focused position; skips the initial mount (StrictMode-safe: compares values, not a run counter)
  const focusedAt = useRef(`${initialService ? 1 : 0}-false`);

  const form = useForm<ConsultationFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- zod default() widens the input type (same as legacy form)
    resolver: zodResolver(schema) as any,
    defaultValues: {
      goals: [],
      service: initialService ?? ('' as ServiceId),
      intensity: 'basic',
      name: '',
      email: '',
      message: '',
    },
  });
  const { register, watch, setValue, formState } = form;
  const { errors } = formState;

  // Preselect when the prop / query param changes after mount
  useEffect(() => {
    if (initialService && form.getValues('service') !== initialService) {
      form.setValue('service', initialService);
      setStep(1);
    }
  }, [initialService, form]);

  // Move focus to the new step heading (not on first render), or to the success heading
  useEffect(() => {
    const key = `${step}-${isSuccess}`;
    if (focusedAt.current === key) return;
    focusedAt.current = key;
    // The next step mounts only after the exit animation (AnimatePresence mode="wait"): wait for it.
    const targetId = isSuccess ? successId : headingIds[step];
    let frame = 0;
    const started = performance.now();
    const tryFocus = () => {
      const el = document.getElementById(targetId);
      if (el) el.focus({ preventScroll: false });
      else if (performance.now() - started < 1000) frame = requestAnimationFrame(tryFocus);
    };
    tryFocus();
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ids are stable
  }, [step, isSuccess]);

  async function handleNext() {
    const valid = await form.trigger(STEP_FIELDS[step], { shouldFocus: true });
    if (!valid) return;
    setDirection(1);
    setStep((s) => s + 1);
  }

  function handleBack() {
    setDirection(-1);
    setSubmitError(false);
    setStep((s) => s - 1);
  }

  async function submit(data: ConsultationFormData) {
    setIsSubmitting(true);
    setSubmitError(false);
    try {
      await onSubmit(data);
      setIsSuccess(true);
    } catch {
      setSubmitError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  function onFormSubmit(e: FormEvent<HTMLFormElement>) {
    // Enter on steps 1–2 advances instead of validating the whole form
    if (step < 2) {
      e.preventDefault();
      void handleNext();
      return;
    }
    void form.handleSubmit(submit)(e);
  }

  if (isSuccess) {
    return (
      <div role="status" className={eeCn('flex flex-col items-center gap-5 py-8 text-center', className)}>
        <span className="flex h-16 w-16 items-center justify-center rounded-ee-pill bg-ee-bordo text-ee-cream" aria-hidden="true">
          <CheckCircle2 size={32} strokeWidth={1.5} />
        </span>
        <Heading id={successId} tabIndex={-1} level={headingLevel} variant="display-md">
          {t(K.success.title)}
        </Heading>
        <Text tone="muted" className="max-w-md">
          {t(K.success.message)}
        </Text>
        <Button asChild variant="bordo" shape="pill" trailingArrow>
          <Link to={ctaHref('home')}>{t(K.success.cta)}</Link>
        </Button>
      </div>
    );
  }

  const motionProps = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, x: direction * 16 },
        animate: { opacity: 1, x: 0, transition: { duration: 0.2, ease: [0.22, 0.61, 0.36, 1] } },
        exit: { opacity: 0, x: direction * -16, transition: { duration: 0.15 } },
      };

  const stepKeys = K.steps[step];
  const goals = watch('goals') ?? [];
  const service = watch('service') ?? '';
  const intensity = watch('intensity') ?? 'basic';
  const message = watch('message') ?? '';

  return (
    <form onSubmit={onFormSubmit} noValidate aria-label={t(K.formLabel)} aria-busy={isSubmitting || undefined} className={eeCn('flex flex-col gap-8', className)}>
      <FormProgress
        label={t(K.progressLabel)}
        steps={K.steps.map((s) => t(s.short))}
        current={step}
        formatStep={(i, n) => t(K.stepCounter, { current: i + 1, total: n })}
      />

      <AnimatePresence mode="wait" initial={false}>
        <motion.fieldset key={step} disabled={isSubmitting} className="flex min-w-0 flex-col gap-6" {...motionProps}>
          <div className="flex flex-col gap-2">
            <Eyebrow>{t(K.stepCounter, { current: step + 1, total: K.steps.length })}</Eyebrow>
            <Heading id={headingIds[step]} tabIndex={-1} level={headingLevel} variant="title">
              {t(stepKeys.title)}
            </Heading>
            <Text tone="muted">{t(stepKeys.subtitle)}</Text>
          </div>

          {step === 0 ? (
            <ChoiceCardGroup
              type="checkbox"
              name="goals"
              labelledBy={headingIds[0]}
              options={CONSULTATION_GOALS.map((o) => ({ value: o.value, label: t(o.labelKey), icon: o.icon }))}
              value={goals}
              onChange={(next) => setValue('goals', next as ConsultationGoal[], { shouldValidate: true })}
              error={errors.goals ? t(K.validation.goals) : undefined}
            />
          ) : null}

          {step === 1 ? (
            <>
              <ChoiceCardGroup
                name="service"
                labelledBy={headingIds[1]}
                options={CONSULTATION_SERVICES.map((o) => ({ value: o.value, label: t(o.labelKey), icon: o.icon }))}
                value={service}
                onChange={(next) => setValue('service', next as ServiceId, { shouldValidate: true })}
                error={errors.service ? t(K.validation.service) : undefined}
              />
              <ChoiceCardGroup
                name="intensity"
                legend={t(K.paceLabel)}
                size="sm"
                options={CONSULTATION_INTENSITIES.map((o) => ({ value: o.value, label: t(o.labelKey) }))}
                value={intensity}
                onChange={(next) => setValue('intensity', next as ConsultationIntensity)}
              />
            </>
          ) : null}

          {step === 2 ? (
            <div className="flex flex-col gap-5">
              <Text variant="small" tone="muted">
                {t(K.requiredNote)}
              </Text>
              <Field label={t(K.fields.name)} required error={errors.name ? t(K.validation.name) : undefined}>
                <TextInput autoComplete="name" {...register('name')} />
              </Field>
              <Field
                label={t(K.fields.email)}
                required
                error={
                  errors.email
                    ? t(errors.email.type === 'too_small' ? K.validation.emailRequired : K.validation.emailInvalid)
                    : undefined
                }
              >
                <TextInput type="email" autoComplete="email" inputMode="email" {...register('email')} />
              </Field>
              <Field
                label={t(K.fields.message)}
                aside={`${message.length}/${MAX_MESSAGE}`}
                hint={t(K.messageHint, { max: MAX_MESSAGE })}
              >
                <TextArea rows={4} maxLength={MAX_MESSAGE} {...register('message')} />
              </Field>
              <Checkbox
                label={t(K.fields.consent)}
                aria-required
                error={errors.consent ? t(K.validation.consent) : undefined}
                {...register('consent')}
              />
            </div>
          ) : null}
        </motion.fieldset>
      </AnimatePresence>

      {submitError ? <FormAlert title={t(K.error.title)}>{t(K.error.body)}</FormAlert> : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        {step > 0 ? (
          <Button variant="outline-dark" shape="pill" onClick={handleBack} disabled={isSubmitting}>
            {t(K.buttons.back)}
          </Button>
        ) : (
          <span aria-hidden="true" className="hidden sm:block" />
        )}
        {step < 2 ? (
          <Button type="submit" variant="bordo" shape="pill" trailingArrow>
            {t(K.buttons.next)}
          </Button>
        ) : (
          <Button type="submit" variant="bordo" shape="pill" disabled={isSubmitting} aria-disabled={isSubmitting || undefined}>
            {isSubmitting ? (
              <>
                <Loader2 aria-hidden="true" size={20} strokeWidth={1.75} className="animate-spin motion-reduce:animate-none" />
                {t(K.buttons.submitting)}
              </>
            ) : (
              t(K.buttons.submit)
            )}
          </Button>
        )}
      </div>
    </form>
  );
}
