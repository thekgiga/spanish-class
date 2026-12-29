import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { eeCn } from '../eeCn';
import { FieldError } from './Field';
import { describedBy } from './fieldContext';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  /** error message under the label (alert icon + bordo text) */
  error?: ReactNode;
  hint?: ReactNode;
}

/**
 * Consent-style checkbox: native input (keyboard + react-hook-form `register`),
 * 20px bordo box, the whole label row is a ≥44px target.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, error, hint, id, className, disabled, 'aria-describedby': ad, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? `ee-check-${autoId}`;
  const hasError = error !== undefined && error !== null && error !== false;
  const errorId = hasError ? `${inputId}-error` : undefined;
  const hintId = hint ? `${inputId}-hint` : undefined;

  return (
    <div className={eeCn('flex flex-col gap-1', className)}>
      <label
        htmlFor={inputId}
        className={eeCn('flex min-h-11 items-start gap-3 py-2', disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer')}
      >
        <span className="relative mt-0.5 flex h-5 w-5 shrink-0">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            disabled={disabled}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy(hintId, errorId, ad)}
            className={eeCn(
              'peer h-5 w-5 cursor-pointer appearance-none rounded border bg-ee-white',
              'transition-colors duration-200 ease-ee motion-reduce:transition-none',
              'checked:border-ee-bordo checked:bg-ee-bordo disabled:cursor-not-allowed',
              hasError ? 'border-ee-bordo ring-1 ring-ee-bordo' : 'border-ee-ink-muted',
            )}
            {...rest}
          />
          <Check
            aria-hidden="true"
            size={14}
            strokeWidth={3}
            className="pointer-events-none absolute left-0.5 top-0.5 text-ee-cream opacity-0 peer-checked:opacity-100"
          />
        </span>
        <span className="font-ee-sans text-ee-body text-ee-ink">{label}</span>
      </label>
      {hint ? (
        <p id={hintId} className="pl-8 font-ee-sans text-ee-small text-ee-ink-muted">
          {hint}
        </p>
      ) : null}
      {hasError ? (
        <FieldError id={errorId} className="pl-8">
          {error}
        </FieldError>
      ) : null}
    </div>
  );
});
