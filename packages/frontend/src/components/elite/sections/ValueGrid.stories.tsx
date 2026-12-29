import type { Meta, StoryObj } from '@storybook/react';
import { ValueGrid } from './ValueGrid';
import { withSectionFrame } from './_story';

const meta: Meta<typeof ValueGrid> = {
  title: 'Elite/Sections/ValueGrid',
  component: ValueGrid,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof ValueGrid>;

export const Default: Story = { args: { eyebrow: 'Zašto Elite Education?', title: 'Naš pristup čini razliku.' } };
export const WithoutNumerals: Story = { args: { title: 'Naš pristup čini razliku.', withNumerals: false, tone: 'white' } };
