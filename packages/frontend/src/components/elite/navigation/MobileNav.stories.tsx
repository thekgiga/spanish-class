import type { Meta, StoryObj } from '@storybook/react';
import { MobileNav } from './MobileNav';
import { ToneProvider } from '../layout/ToneProvider';
import { withEliteTheme } from '../primitives/_story/EliteStoryFrame';

const meta: Meta<typeof MobileNav> = {
  title: 'Elite/Navigation/MobileNav',
  component: MobileNav,
  decorators: [withEliteTheme],
  parameters: { layout: 'fullscreen', viewport: { defaultViewport: 'mobile1' } },
  render: (args) => (
    <ToneProvider tone="bordo-deep">
      <div data-tone="bordo-deep" className="ee-on-dark ee-header-bar flex h-ee-header items-center justify-end px-6">
        <MobileNav {...args} />
      </div>
    </ToneProvider>
  ),
};
export default meta;
type Story = StoryObj<typeof MobileNav>;

/** Hamburger only (closed). */
export const Closed: Story = {};
/** Drawer open: accordions, language list, login, full-width gold CTA. */
export const Open: Story = { args: { defaultOpen: true } };
