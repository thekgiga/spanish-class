import type { Meta, StoryObj } from '@storybook/react';
import { CalendarDays } from 'lucide-react';
import { HeroSplit } from './HeroSplit';
import { PLACEHOLDER_ASSETS } from './placeholders';
import { withSectionFrame } from './_story';

const meta: Meta<typeof HeroSplit> = {
  title: 'Elite/Sections/HeroSplit',
  component: HeroSplit,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof HeroSplit>;

const args = {
  titleLine1: 'Znanje otvara vrata.',
  titleLine2: 'Mi Vam pokazujemo put.',
  lead: 'Elite Education povezuje obrazovanje, jezičko usavršavanje i međunarodne mogućnosti, pružajući individualno savetovanje i podršku pri ostvarivanju akademskih ciljeva u Španiji.',
  primaryCta: { label: 'Zakažite konsultaciju', to: '/contact', icon: CalendarDays },
  secondaryCta: { label: 'Istražite naše usluge', to: '/services' },
  image: { ...PLACEHOLDER_ASSETS.hero, alt: 'Zgrada Metropolis u Madridu pri zalasku sunca' },
};
export const Home: Story = { args };
export const Compact: Story = {
  args: { ...args, size: 'compact', titleLine1: undefined, titleLine2: undefined, eyebrow: 'Usluge', title: 'Pronađite svoj put do novih prilika.', secondaryCta: undefined },
};
