/** "Zašto Elite Education? — Naš pristup čini razliku." (homepage + O nama). */
import type { LucideIcon } from 'lucide-react';
import { BookMarked, HeartHandshake, ScanSearch, UserRound } from 'lucide-react';

export type ValueId = 'individual' | 'expertise' | 'transparency' | 'support';

export interface ValueConfig {
  id: ValueId;
  icon: LucideIcon;
  numeral: string;
  i18n: { title: string; text: string };
}

const keys = (id: ValueId) => ({
  title: `home:ee.why.items.${id}.title`,
  text: `home:ee.why.items.${id}.text`,
});

export const VALUES: readonly ValueConfig[] = [
  { id: 'individual', icon: UserRound, numeral: '01', i18n: keys('individual') },
  { id: 'expertise', icon: BookMarked, numeral: '02', i18n: keys('expertise') },
  { id: 'transparency', icon: ScanSearch, numeral: '03', i18n: keys('transparency') },
  { id: 'support', icon: HeartHandshake, numeral: '04', i18n: keys('support') },
];

export const VALUES_SECTION_KEYS = {
  eyebrow: 'home:ee.why.eyebrow',
  title: 'home:ee.why.title',
} as const;
