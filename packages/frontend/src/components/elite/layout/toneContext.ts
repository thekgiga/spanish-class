import { createContext, useContext } from 'react';

/** Background tone of the surface a component sits on. */
export type EliteTone = 'cream' | 'white' | 'bordo' | 'bordo-deep';

export const DARK_TONES: readonly EliteTone[] = ['bordo', 'bordo-deep'];

export function isDarkTone(tone: EliteTone): boolean {
  return DARK_TONES.includes(tone);
}

/**
 * Provided by <Section> (and <Card>, <ToneProvider>). Primitives read it to pick
 * on-dark vs on-light defaults when their own `tone` prop is omitted.
 * Outside any provider the page canvas is cream (light).
 */
export const ToneContext = createContext<EliteTone>('cream');

export interface ToneInfo {
  tone: EliteTone;
  /** true on bordo / bordo-deep surfaces */
  isDark: boolean;
}

export function useTone(): ToneInfo {
  const tone = useContext(ToneContext);
  return { tone, isDark: isDarkTone(tone) };
}
