import type { Meta, StoryObj } from '@storybook/react';
import { ProcessSteps } from './ProcessSteps';
import { withSectionFrame } from './_story';

const meta: Meta<typeof ProcessSteps> = {
  title: 'Elite/Sections/ProcessSteps',
  component: ProcessSteps,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof ProcessSteps>;

export const Home: Story = { args: { title: 'Vaš cilj. Naš plan.', cta: { label: 'Kako izgleda saradnja', to: '/about#saradnja' } } };
export const AboutAnchor: Story = { args: { id: 'saradnja', tone: 'cream', eyebrow: 'Saradnja', title: 'Vaš cilj. Naš plan.' } };
