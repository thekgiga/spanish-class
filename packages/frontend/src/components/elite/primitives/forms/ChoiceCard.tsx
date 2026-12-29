import { useId, type ReactNode } from 'react';
import { Check, type LucideIcon } from 'lucide-react';
import { eeCn } from '../eeCn';
import { Icon } from '../Icon';
import { FieldError } from './Field';
import { describedBy } from './fieldContext';

export interface ChoiceCardProps {
  type: 'radio' | 'checkbox';
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string, checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  /** md = icon card (≥64px) · sm = compact pill-like option (48px) */
  size?: 'md' | 'sm';
  disabled?: boolean;
  className?: string;
}

/**
 * Selectable card backed by a native radio/checkbox (arrow keys / Space work
 * natively; the input covers the card, so its focus ring outlines the card).
 * Selected = bordo border + bordo tint + check marker (never color alone).
 */
export function ChoiceCard({
  type,
  name,
  value,
  checked,
  onChange,
  label,
  description,
  icon,
  size = 'md',
  disabled = false,
  className,
}: ChoiceCardProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const descId = description ? `${id}-desc` : undefined;

  return (
    <div
      className={eeCn(
        'relative flex items-center gap-4 rounded-ee-lg border px-4 transition-colors duration-200 ease-ee motion-reduce:transition-none',
        size === 'md' ? 'min-h-16 py-3' : 'min-h-ee-control-md py-2',
        checked ? 'border-ee-bordo bg-ee-bordo-tint ring-1 ring-ee-bordo' : 'border-ee-line bg-ee-white hover:border-ee-bordo',
        disabled && 'opacity-60',
        className,
      )}
    >
      <input
        id={id}
        type={type}
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(value, e.target.checked)}
        aria-labelledby={labelId}
        aria-describedby={descId}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-ee-lg disabled:cursor-not-allowed"
      />
      {icon ? <Icon icon={icon} size={22} tone="bordo" className="pointer-events-none relative" /> : null}
      <span className="pointer-events-none relative flex min-w-0 flex-1 flex-col">
        <span id={labelId} className="font-ee-sans text-ee-body font-semibold text-ee-ink">
          {label}
        </span>
        {description ? (
          <span id={descId} className="font-ee-sans text-ee-small text-ee-ink-muted">
            {description}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        className={eeCn(
          'pointer-events-none relative flex h-5 w-5 shrink-0 items-center justify-center border',
          type === 'radio' ? 'rounded-ee-pill' : 'rounded',
          checked ? 'border-ee-bordo bg-ee-bordo text-ee-cream' : 'border-ee-ink-muted bg-ee-white',
        )}
      >
        {checked ? <Check size={14} strokeWidth={3} /> : null}
      </span>
    </div>
  );
}

export interface ChoiceOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
}

interface ChoiceCardGroupBase {
  name: string;
  options: readonly ChoiceOption[];
  /** visible legend; or pass `labelledBy` to point at an existing heading */
  legend?: ReactNode;
  labelledBy?: string;
  description?: ReactNode;
  error?: ReactNode;
  columns?: 1 | 2;
  size?: ChoiceCardProps['size'];
  disabled?: boolean;
  className?: string;
}

export interface RadioCardGroupProps extends ChoiceCardGroupBase {
  type?: 'radio';
  value: string;
  onChange: (value: string) => void;
}

export interface CheckboxCardGroupProps extends ChoiceCardGroupBase {
  type: 'checkbox';
  value: readonly string[];
  onChange: (value: string[]) => void;
}

export type ChoiceCardGroupProps = RadioCardGroupProps | CheckboxCardGroupProps;

/** Fieldset of ChoiceCards: single select (`type="radio"`, default) or multi select (`type="checkbox"`). */
export function ChoiceCardGroup(props: ChoiceCardGroupProps) {
  const { name, options, legend, labelledBy, description, error, columns = 2, size, disabled, className } = props;
  const id = useId();
  const descId = description ? `${id}-desc` : undefined;
  const hasError = error !== undefined && error !== null && error !== false;
  const errorId = hasError ? `${id}-error` : undefined;
  const isCheckbox = props.type === 'checkbox';

  const isChecked = (v: string) => (isCheckbox ? props.value.includes(v) : props.value === v);
  const handle = (v: string, checked: boolean) => {
    if (props.type === 'checkbox') {
      props.onChange(checked ? [...props.value, v] : props.value.filter((x) => x !== v));
    } else {
      props.onChange(v);
    }
  };

  return (
    <fieldset
      aria-labelledby={legend ? undefined : labelledBy}
      aria-describedby={describedBy(descId, errorId)}
      aria-invalid={hasError || undefined}
      disabled={disabled}
      className={eeCn('flex min-w-0 flex-col gap-3', className)}
    >
      {legend ? <legend className="mb-1 font-ee-sans text-ee-body font-semibold text-ee-ink">{legend}</legend> : null}
      {description ? (
        <p id={descId} className="font-ee-sans text-ee-small text-ee-ink-muted">
          {description}
        </p>
      ) : null}
      <div className={eeCn('grid grid-cols-1 gap-3', columns === 2 && 'sm:grid-cols-2')}>
        {options.map((o) => (
          <ChoiceCard
            key={o.value}
            type={isCheckbox ? 'checkbox' : 'radio'}
            name={name}
            value={o.value}
            checked={isChecked(o.value)}
            onChange={handle}
            label={o.label}
            description={o.description}
            icon={o.icon}
            size={size}
            disabled={disabled}
          />
        ))}
      </div>
      {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
    </fieldset>
  );
}

/** Alias: single-select ChoiceCardGroup. */
export function RadioCardGroup(props: Omit<RadioCardGroupProps, 'type'>) {
  return <ChoiceCardGroup {...props} type="radio" />;
}
