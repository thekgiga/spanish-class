import type { Meta, StoryObj } from '@storybook/react';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Section } from '../layout/Section';
import { withEliteTheme } from '../primitives/_story/EliteStoryFrame';

const meta: Meta<typeof LanguageSwitcher> = {
  title: 'Elite/Navigation/LanguageSwitcher',
  component: LanguageSwitcher,
  decorators: [withEliteTheme],
  argTypes: { variant: { control: 'inline-radio', options: ['compact', 'list'] } },
};
export default meta;
type Story = StoryObj<typeof LanguageSwitcher>;

/** Header: "SR · EN · ES" on bordo-deep. */
export const CompactOnDark: Story = {
  args: { variant: 'compact' },
  render: (args) => (
    <Section tone="bordo-deep" spacing="sm" className="px-8">
      <LanguageSwitcher {...args} />
    </Section>
  ),
};
/** Mobile menu / footer list on bordo. */
export const ListOnDark: Story = {
  args: { variant: 'list' },
  render: (args) => (
    <Section tone="bordo" spacing="sm" className="px-8">
      <LanguageSwitcher {...args} />
    </Section>
  ),
};
/** Light grounds (cream) — bordo current marker. */
export const OnLight: Story = {
  render: () => (
    <Section tone="cream" spacing="sm" className="flex flex-col gap-6 px-8">
      <LanguageSwitcher variant="compact" />
      <LanguageSwitcher variant="list" />
    </Section>
  ),
};
