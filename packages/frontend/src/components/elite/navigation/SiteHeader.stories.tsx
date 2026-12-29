import type { Meta, StoryObj } from '@storybook/react';
import { SiteHeader } from './SiteHeader';
import { MainNav } from './MainNav';
import { NavDropdownPanel } from './NavDropdownPanel';
import { GUIDE_NAV_CHILDREN, SERVICE_NAV_CHILDREN } from '../config/navigation.config';
import { withEliteTheme } from '../primitives/_story/EliteStoryFrame';

const meta: Meta<typeof SiteHeader> = {
  title: 'Elite/Navigation/SiteHeader',
  component: SiteHeader,
  decorators: [withEliteTheme],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof SiteHeader>;

/** Mock row A (88px). Resize the canvas to 1536 for the full lockup, <1024 for the mobile bar. */
export const Default: Story = {};
/** Mock A4 — Usluge dropdown open (one at a time in the build). */
export const UslugeOpen: Story = { args: { openMenu: 'services' }, render: (args) => <div className="min-h-80"><SiteHeader {...args} /></div> };
/** Mock A4 — Elite Guide dropdown open. */
export const EliteGuideOpen: Story = { args: { openMenu: 'guide' }, render: (args) => <div className="min-h-80"><SiteHeader {...args} /></div> };
/** After scrolling ~80px: 72px bar + shadow. */
export const Compact: Story = { args: { compact: true } };

/** Desktop nav on its own (on the header paint). */
export const MainNavOnly: StoryObj<typeof MainNav> = {
  render: () => (
    <div data-tone="bordo-deep" className="ee-on-dark ee-header-bar flex h-ee-header items-center px-8">
      <MainNav />
    </div>
  ),
};

/** Both dropdown panels side by side (static, as drawn in the mock). */
export const DropdownPanels: StoryObj<typeof NavDropdownPanel> = {
  render: () => (
    <div className="flex items-start gap-10 bg-ee-bordo-deep p-10">
      <NavDropdownPanel items={SERVICE_NAV_CHILDREN} inMenu={false} />
      <NavDropdownPanel items={GUIDE_NAV_CHILDREN} inMenu={false} />
    </div>
  ),
};
