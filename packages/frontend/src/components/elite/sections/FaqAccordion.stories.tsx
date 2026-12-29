import type { Meta, StoryObj } from '@storybook/react';
import { FaqAccordion } from './FaqAccordion';
import { withSectionFrame } from './_story';

const meta: Meta<typeof FaqAccordion> = {
  title: 'Elite/Sections/FaqAccordion',
  component: FaqAccordion,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof FaqAccordion>;

export const Default: Story = { args: { title: 'Često postavljana pitanja' } };
export const FirstOpen: Story = { args: { title: 'Često postavljana pitanja', defaultOpen: 'unedasiss' } };
