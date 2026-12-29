import type { Meta, StoryObj } from '@storybook/react';
import { FounderStory } from './FounderStory';
import { PortraitPlaceholder } from './AboutTeaser';
import { withSectionFrame } from './_story';

const meta: Meta<typeof FounderStory> = {
  title: 'Elite/Sections/FounderStory',
  component: FounderStory,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof FounderStory>;

const args = {
  eyebrow: 'O osnivačici',
  paragraphs: [
    'Moje interesovanje za španski rodilo se još u mlađim danima i vremenom preraslo u želju da upoznam svet koji sam dotad otkrivala kroz jezik.',
    'Iako je španski jezik ostao važan deo mog profesionalnog i ličnog identiteta, iskustva koja su usledila otvorila su mi nove perspektive i interesovanja.',
    'Danas, Elite Education predstavlja prirodan nastavak svega što sam tokom godina učila, istraživala i doživela.',
  ],
};
export const WithPortrait: Story = { args: { ...args, portrait: <PortraitPlaceholder /> } };
export const PortraitRight: Story = { args: { ...args, portrait: <PortraitPlaceholder />, reverse: true, tone: 'white' } };
export const TextOnly: Story = { args };
