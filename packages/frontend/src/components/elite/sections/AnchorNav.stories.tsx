import type { Meta, StoryObj } from '@storybook/react';
import { AnchorNav } from './AnchorNav';
import { withSectionFrame } from './_story';

const meta: Meta<typeof AnchorNav> = {
  title: 'Elite/Sections/AnchorNav',
  component: AnchorNav,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof AnchorNav>;

export const Services: Story = {
  args: {
    ariaLabel: 'Usluge na ovoj stranici',
    items: [
      { id: 'studije', href: '#studije', numeral: '01', label: 'Studije u Španiji' },
      { id: 'spanski', href: '#spanski', numeral: '02', label: 'Španski jezik' },
      { id: 'kampovi', href: '#kampovi', numeral: '03', label: 'Jezički kampovi i obrazovni programi' },
      { id: 'konsultacije', href: '#konsultacije', numeral: '04', label: 'Konsultacije za Španiju' },
    ],
  },
};
