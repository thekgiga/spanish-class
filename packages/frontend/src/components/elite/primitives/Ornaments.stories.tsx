import type { Meta, StoryObj } from '@storybook/react';
import { BookOpen, GraduationCap, Plane, MapPin, CircleHelp, FileText } from 'lucide-react';
import { Divider } from './Divider';
import { Numeral } from './Numeral';
import { Icon } from './Icon';
import { Section } from '../layout/Section';
import { Stack } from '../layout/Stack';
import { Cluster } from '../layout/Cluster';
import { withEliteTheme } from './_story/EliteStoryFrame';

const meta: Meta = {
  title: 'Elite/Primitives/Ornaments',
  decorators: [withEliteTheme],
};
export default meta;
type Story = StoryObj;

export const Dividers: Story = {
  render: () => (
    <Stack gap="lg">
      <Divider />
      <Divider tone="bordo" length="rule" />
      <Cluster gap="lg" className="h-16" align="stretch">
        <span>Logo</span>
        <Divider orientation="vertical" tone="bordo" />
        <span>Wordmark</span>
      </Cluster>
      <Section tone="bordo" spacing="sm" className="px-8">
        <Stack gap="md">
          <Divider />
          <Divider tone="cream" length="lg" />
        </Stack>
      </Section>
    </Stack>
  ),
};

export const Numerals: Story = {
  render: () => (
    <Cluster gap="xl">
      <Numeral value="01" withDivider />
      <Numeral value="02" withDivider />
      <Numeral value="03" />
      <Section tone="bordo" spacing="sm" className="px-8">
        <Numeral value="04" withDivider />
      </Section>
    </Cluster>
  ),
};

export const Icons: Story = {
  render: () => (
    <Stack gap="lg">
      <Cluster gap="lg">
        <Icon icon={GraduationCap} size={36} />
        <Icon icon={BookOpen} size={36} />
        <Icon icon={Plane} size={36} />
        <Icon icon={FileText} size={22} />
        <Icon icon={MapPin} size={22} />
        <Icon icon={CircleHelp} size={22} label="Pomoć" />
      </Cluster>
      <Section tone="bordo" spacing="sm" className="px-8">
        <Cluster gap="lg">
          <Icon icon={GraduationCap} size={36} />
          <Icon icon={BookOpen} size={28} tone="cream" />
        </Cluster>
      </Section>
    </Stack>
  ),
};
