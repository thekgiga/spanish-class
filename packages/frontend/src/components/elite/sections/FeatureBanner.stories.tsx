import type { Meta, StoryObj } from '@storybook/react';
import { FeatureBanner } from './FeatureBanner';
import { withSectionFrame } from './_story';

const meta: Meta<typeof FeatureBanner> = {
  title: 'Elite/Sections/FeatureBanner',
  component: FeatureBanner,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof FeatureBanner>;

const args = {
  eyebrow: 'Španija iz prve ruke',
  title: 'Planirate Španiju? Pitajte sve što Vas zanima.',
  body: 'Razgovor o životu u Španiji iz ličnog iskustva — od svakodnevnog života, stanovanja i troškova, do studiranja, kulture, navika i svega što život u Španiji čini drugačijim.',
  cta: { label: 'Saznajte više', to: '/services#konsultacije' },
};
export const Bordo: Story = { args };
export const Cream: Story = { args: { ...args, tone: 'cream', spacing: 'md' } };
