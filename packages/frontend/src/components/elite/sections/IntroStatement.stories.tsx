import type { Meta, StoryObj } from '@storybook/react';
import { IntroStatement } from './IntroStatement';
import { withSectionFrame } from './_story';

const meta: Meta<typeof IntroStatement> = {
  title: 'Elite/Sections/IntroStatement',
  component: IntroStatement,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof IntroStatement>;

export const Default: Story = {
  args: {
    title: 'Mogućnosti počinju dobrim izborom.',
    body: 'Verujemo da obrazovanje otvara mogućnosti, a pravi izbor oblikuje budućnost.',
    cta: { label: 'O nama', to: '/about' },
  },
};
