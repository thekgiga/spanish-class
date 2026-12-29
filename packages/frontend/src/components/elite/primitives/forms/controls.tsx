import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { eeCn } from '../eeCn';
import { controlBase, controlState, describedBy, useFieldContext } from './fieldContext';

/** Resolves id / aria-* from the surrounding <Field> (explicit props win). */
function useControlProps(props: {
  id?: string;
  invalid?: boolean;
  required?: boolean;
  'aria-describedby'?: string;
}) {
  const field = useFieldContext();
  const invalid = props.invalid ?? field?.invalid ?? false;
  return {
    id: props.id ?? field?.id,
    invalid,
    'aria-invalid': invalid || undefined,
    'aria-required': (props.required ?? field?.required) || undefined,
    'aria-describedby': describedBy(field?.hintId, field?.errorId, props['aria-describedby']),
  };
}

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** force the invalid look outside a <Field> */
  invalid?: boolean;
}

/** Single-line text input (48px). Use inside `<Field>`; works with react-hook-form `register`. */
export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { invalid, className, type = 'text', id, 'aria-describedby': ad, ...rest },
  ref,
) {
  const { invalid: isInvalid, ...a11y } = useControlProps({ id, invalid, required: rest.required, 'aria-describedby': ad });
  return (
    <input
      ref={ref}
      type={type}
      {...rest}
      {...a11y}
      className={eeCn(controlBase, controlState(isInvalid), 'h-ee-control-md', className)}
    />
  );
});

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

/** Multi-line text input (vertical resize only). */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { invalid, className, rows = 4, id, 'aria-describedby': ad, ...rest },
  ref,
) {
  const { invalid: isInvalid, ...a11y } = useControlProps({ id, invalid, required: rest.required, 'aria-describedby': ad });
  return (
    <textarea
      ref={ref}
      rows={rows}
      {...rest}
      {...a11y}
      className={eeCn(controlBase, controlState(isInvalid), 'min-h-32 resize-y py-3', className)}
    />
  );
});

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

/** Native <select> (no portal, so it stays inside .ee-theme) with a bordo chevron. Pass <option>s as children. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { invalid, className, children, id, 'aria-describedby': ad, ...rest },
  ref,
) {
  const { invalid: isInvalid, ...a11y } = useControlProps({ id, invalid, required: rest.required, 'aria-describedby': ad });
  return (
    <div className="relative">
      <select
        ref={ref}
        {...rest}
        {...a11y}
        className={eeCn(controlBase, controlState(isInvalid), 'h-ee-control-md cursor-pointer appearance-none pr-12', className)}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        size={20}
        strokeWidth={1.5}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ee-bordo"
      />
    </div>
  );
});
