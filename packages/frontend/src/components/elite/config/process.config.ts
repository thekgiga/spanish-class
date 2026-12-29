/** "Vaš cilj. Naš plan." — 4-step process (homepage, O nama #saradnja, Usluge). */
import type { LucideIcon } from 'lucide-react';
import { FileCheck2, LifeBuoy, MessagesSquare, Signpost } from 'lucide-react';
import type { CtaTarget } from './ctas';

export type ProcessStepId = 'talk' | 'guide' | 'prepare' | 'support';

export interface ProcessStepConfig {
  id: ProcessStepId;
  numeral: string;
  icon: LucideIcon;
  i18n: { title: string; text: string };
}

const keys = (id: ProcessStepId) => ({
  title: `home:ee.process.steps.${id}.title`,
  text: `home:ee.process.steps.${id}.text`,
});

export const PROCESS_STEPS: readonly ProcessStepConfig[] = [
  { id: 'talk', numeral: '01', icon: MessagesSquare, i18n: keys('talk') },
  { id: 'guide', numeral: '02', icon: Signpost, i18n: keys('guide') },
  { id: 'prepare', numeral: '03', icon: FileCheck2, i18n: keys('prepare') },
  { id: 'support', numeral: '04', icon: LifeBuoy, i18n: keys('support') },
];

/** Anchor id of the process section on /about. */
export const COLLABORATION_ANCHOR = 'saradnja';

export const PROCESS_SECTION_KEYS: {
  title: string;
  button: string;
  buttonTarget: CtaTarget;
  aboutEyebrow: string;
} = {
  title: 'home:ee.process.title',
  /** "Kako izgleda saradnja" — on the homepage; omit on /about itself. */
  button: 'home:ee.process.button',
  buttonTarget: 'collaboration',
  /** Eyebrow used above the section on /about#saradnja. */
  aboutEyebrow: 'about:ee.collaboration.eyebrow',
};
