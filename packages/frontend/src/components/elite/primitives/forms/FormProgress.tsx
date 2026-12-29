import type { ReactNode } from 'react';
import { AlertCircle, Check, CheckCircle2, Info } from 'lucide-react';
import { eeCn } from '../eeCn';

export interface FormProgressProps {
  /** short step names, e.g. ["Ciljevi", "Usluga", "Kontakt"] */
  steps: readonly ReactNode[];
  /** 0-based index of the current step */
  current: number;
  /** accessible name of the list, e.g. "Napredak" */
  label: string;
  /** screen-reader text per step, e.g. (i, n) => `Korak ${i + 1} od ${n}` */
  formatStep?: (index: number, total: number) => string;
  className?: string;
}

/**
 * Numbered step indicator on a hairline. Done = bordo disc + check,
 * current = bordo ring (aria-current="step"), upcoming = muted ring.
 */
export function FormProgress({ steps, current, label, formatStep, className }: FormProgressProps) {
  const total = steps.length;
  return (
    <ol aria-label={label} className={eeCn('flex', className)}>
      {steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={i} aria-current={active ? 'step' : undefined} className="relative flex min-w-0 flex-1 flex-col items-center gap-2 px-1 text-center">
            {i > 0 ? (
              <span
                aria-hidden="true"
                className={eeCn('absolute right-1/2 top-4 h-px w-full', i <= current ? 'bg-ee-bordo' : 'bg-ee-line')}
              />
            ) : null}
            <span
              aria-hidden="true"
              className={eeCn(
                'relative flex h-8 w-8 items-center justify-center rounded-ee-pill border font-ee-sans text-ee-small font-semibold',
                'transition-colors duration-200 ease-ee motion-reduce:transition-none',
                done && 'border-ee-bordo bg-ee-bordo text-ee-cream',
                active && 'border-ee-bordo bg-ee-white text-ee-bordo ring-1 ring-ee-bordo',
                !done && !active && 'border-ee-line bg-ee-white text-ee-ink-muted',
              )}
            >
              {done ? <Check size={16} strokeWidth={2.5} /> : i + 1}
            </span>
            <span
              className={eeCn(
                'font-ee-sans text-ee-small',
                active ? 'font-semibold text-ee-ink' : 'text-ee-ink-muted',
              )}
            >
              {formatStep ? <span className="sr-only">{formatStep(i, total)}: </span> : null}
              {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export type FormAlertTone = 'error' | 'success' | 'info';

export interface FormAlertProps {
  tone?: FormAlertTone;
  title?: ReactNode;
  children?: ReactNode;
  /** default: "alert" for errors, "status" otherwise */
  role?: 'alert' | 'status';
  className?: string;
}

const alertIcon = { error: AlertCircle, success: CheckCircle2, info: Info } as const;

/** Inline form message (submit error, success note). Icon + text, never color alone. */
export function FormAlert({ tone = 'error', title, children, role, className }: FormAlertProps) {
  const IconCmp = alertIcon[tone];
  return (
    <div
      role={role ?? (tone === 'error' ? 'alert' : 'status')}
      className={eeCn(
        'flex items-start gap-3 rounded-ee-md border px-4 py-3 font-ee-sans text-ee-ink',
        tone === 'info' ? 'border-ee-line bg-ee-white' : 'border-ee-bordo bg-ee-bordo-tint',
        className,
      )}
    >
      <IconCmp aria-hidden="true" size={22} strokeWidth={1.75} className="mt-px shrink-0 text-ee-bordo" />
      <div className="flex flex-col gap-1">
        {title ? <p className="text-ee-body font-semibold">{title}</p> : null}
        {children ? <div className="text-ee-small">{children}</div> : null}
      </div>
    </div>
  );
}
