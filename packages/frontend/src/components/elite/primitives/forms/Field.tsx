import { useId, useMemo, type ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import { eeCn } from '../eeCn';
import { FieldContext, type FieldContextValue } from './fieldContext';

export interface FieldErrorProps {
  id?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Inline validation message: bordo text + alert icon (never color alone).
 * `role="alert"` so it is announced when it appears.
 */
export function FieldError({ id, children, className }: FieldErrorProps) {
  return (
    <p id={id} role="alert" className={eeCn('flex items-start gap-2 font-ee-sans text-ee-small font-semibold text-ee-bordo', className)}>
      <AlertCircle aria-hidden="true" size={18} strokeWidth={1.75} className="mt-px shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export interface FieldProps {
  label: ReactNode;
  /** control id; generated when omitted (read by the control through context) */
  id?: string;
  hint?: ReactNode;
  /** error message; also flips the control to its invalid state */
  error?: ReactNode;
  /** visual "*" marker (aria-hidden) + `aria-required` on the control */
  required?: boolean;
  /** right-aligned extra next to the label (e.g. a character counter) */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Label + control + hint + error, with ids and aria-describedby wired for you.
 * Put exactly one TextInput / TextArea / Select inside.
 */
export function Field({ label, id, hint, error, required = false, aside, children, className }: FieldProps) {
  const autoId = useId();
  const controlId = id ?? `ee-field-${autoId}`;
  const hasError = error !== undefined && error !== null && error !== false;
  const ctx = useMemo<FieldContextValue>(
    () => ({
      id: controlId,
      hintId: hint ? `${controlId}-hint` : undefined,
      errorId: hasError ? `${controlId}-error` : undefined,
      invalid: hasError,
      required,
    }),
    [controlId, hint, hasError, required],
  );

  return (
    <FieldContext.Provider value={ctx}>
      <div className={eeCn('flex flex-col gap-2', className)}>
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor={controlId} className="font-ee-sans text-ee-body font-semibold text-ee-ink">
            {label}
            {required ? (
              <span aria-hidden="true" className="ml-1 text-ee-bordo">
                *
              </span>
            ) : null}
          </label>
          {aside ? <span className="font-ee-sans text-ee-small text-ee-ink-muted">{aside}</span> : null}
        </div>
        {children}
        {hint ? (
          <p id={ctx.hintId} className="font-ee-sans text-ee-small text-ee-ink-muted">
            {hint}
          </p>
        ) : null}
        {hasError ? <FieldError id={ctx.errorId}>{error}</FieldError> : null}
      </div>
    </FieldContext.Provider>
  );
}
