import type { Meta, StoryObj } from '@storybook/react';
import { AboutTeaser, PortraitPlaceholder } from './AboutTeaser';
import { withSectionFrame } from './_story';

const meta: Meta<typeof AboutTeaser> = {
  title: 'Elite/Sections/AboutTeaser',
  component: AboutTeaser,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof AboutTeaser>;

const args = {
  eyebrow: 'O nama',
  quote: 'Ne želimo da budemo samo mesto na koje dolazite po informacije. Želimo da budemo Vaša podrška kroz ceo proces.',
  link: { label: 'O nama', to: '/about' },
};
export const WithPortrait: Story = { args: { ...args, portrait: <PortraitPlaceholder /> } };
export const Centered: Story = { args: { ...args, tone: 'cream' } };
