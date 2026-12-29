import type { Meta, StoryObj } from '@storybook/react';
import { LeadStatement } from './LeadStatement';
import { withSectionFrame } from './_story';

const meta: Meta<typeof LeadStatement> = {
  title: 'Elite/Sections/LeadStatement',
  component: LeadStatement,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof LeadStatement>;

export const Default: Story = {
  args: {
    paragraphs: [
      'Moje akademsko obrazovanje, iskustvo u podučavanju španskog jezika, učešće u međunarodnim programima i boravak u različitim kulturnim okruženjima oblikovali su moj pogled na obrazovanje.',
    ],
  },
};
export const Cream: Story = { args: { ...Default.args, tone: 'cream' } };
