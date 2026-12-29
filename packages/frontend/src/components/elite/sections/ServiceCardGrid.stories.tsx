import type { Meta, StoryObj } from '@storybook/react';
import { ServiceCardGrid } from './ServiceCardGrid';
import { TransEm } from '../primitives/TransEm';
import { withSectionFrame } from './_story';

const meta: Meta<typeof ServiceCardGrid> = {
  title: 'Elite/Sections/ServiceCardGrid',
  component: ServiceCardGrid,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof ServiceCardGrid>;

export const Home: Story = { args: { spacing: 'mock', eyebrow: 'Naše usluge', title: <TransEm i18nKey="home:ee.services.title" /> } };
export const WithoutChecklist: Story = { args: { withChecklist: false, tone: 'white', title: <TransEm i18nKey="home:ee.services.title" /> } };
