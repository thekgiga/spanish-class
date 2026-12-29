import type { ReactNode } from 'react';
import { ToneContext, type EliteTone } from './toneContext';

export interface ToneProviderProps {
  tone: EliteTone;
  children: ReactNode;
}

/**
 * Sets the tone context without rendering a background. Use when a component
 * paints its own dark/light surface without <Section> (e.g. a hero overlay,
 * the header bar, a dropdown panel).
 */
export function ToneProvider({ tone, children }: ToneProviderProps) {
  return <ToneContext.Provider value={tone}>{children}</ToneContext.Provider>;
}
