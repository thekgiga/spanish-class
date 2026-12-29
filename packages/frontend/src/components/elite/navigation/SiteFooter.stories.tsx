import type { Meta, StoryObj } from '@storybook/react';
import { SiteFooter } from './SiteFooter';
import { withEliteTheme } from '../primitives/_story/EliteStoryFrame';

const meta: Meta<typeof SiteFooter> = {
  title: 'Elite/Navigation/SiteFooter',
  component: SiteFooter,
  decorators: [withEliteTheme],
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof SiteFooter>;

/** Extrapolated footer (no mock). Contact values are PLACEHOLDER_* until the client supplies them. */
export const Default: Story = {};
