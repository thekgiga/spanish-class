import { createContext, useContext } from 'react';

/** Wiring shared by `<Field>` and the controls inside it (ids, aria-describedby, invalid). */
export interface FieldContextValue {
  id: string;
  hintId?: string;
  errorId?: string;
  invalid: boolean;
  required: boolean;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

export function useFieldContext(): FieldContextValue | null {
  return useContext(FieldContext);
}

/** Joins aria-describedby ids, dropping empties. */
export function describedBy(...ids: Array<string | undefined | false>): string | undefined {
  const list = ids.filter(Boolean).join(' ');
  return list || undefined;
}

/**
 * Shared visual for text-like controls (TextInput, TextArea, Select): white
 * surface, warm hairline, bordo border on focus/invalid, 48px min height.
 */
export const controlBase = [
  'block w-full rounded-ee-md border bg-ee-white px-4 font-ee-sans text-ee-body text-ee-ink',
  'placeholder:text-ee-ink-muted',
  'transition-colors duration-200 ease-ee motion-reduce:transition-none',
  'focus:border-ee-bordo',
  'disabled:cursor-not-allowed disabled:bg-ee-cream disabled:opacity-60',
].join(' ');

export const controlState = (invalid: boolean) =>
  invalid ? 'border-ee-bordo ring-1 ring-ee-bordo' : 'border-ee-line hover:border-ee-ink-muted';
