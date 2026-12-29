import type { Meta, StoryObj } from '@storybook/react';
import { GraduationCap } from 'lucide-react';
import { Card } from './Card';
import { Numeral } from './Numeral';
import { Icon } from './Icon';
import { Heading } from './Heading';
import { Text } from './Text';
import { CheckList } from './CheckList';
import { ArrowLink } from './ArrowLink';
import { Section } from '../layout/Section';
import { Stack } from '../layout/Stack';
import { withEliteTheme } from './_story/EliteStoryFrame';

const meta: Meta<typeof Card> = {
  title: 'Elite/Primitives/Card',
  component: Card,
  decorators: [withEliteTheme],
  tags: ['autodocs'],
  argTypes: {
    surface: { control: 'inline-radio', options: ['white', 'cream'] },
    padding: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
  },
};
export default meta;
type Story = StoryObj<typeof Card>;

/** Composition used by the (sections-layer) ServiceCard — mock card 01. */
const ServiceCardSample = () => (
  <Card as="article" interactive className="flex max-w-md gap-5">
    <Numeral value="01" withDivider />
    <Stack gap="xs">
      <Icon icon={GraduationCap} size={36} />
      <Heading level={3}>Studije u Španiji</Heading>
      <Heading level={4}>Od prve ideje do upisa.</Heading>
      <Text className="mt-3">Odabir studija koji odgovara Vašim interesovanjima, ciljevima i mogućnostima.</Text>
      <CheckList size="small" items={['Izbor fakulteta', 'Priprema dokumentacije', 'Prijava na fakultet']} />
      <ArrowLink href="#studije" className="mt-3 self-start">Saznajte više</ArrowLink>
    </Stack>
  </Card>
);

export const ServiceCard: Story = { render: () => <ServiceCardSample /> };

export const Surfaces: Story = {
  render: () => (
    <Stack gap="lg" className="max-w-md">
      <Card surface="white"><Text>White surface (default)</Text></Card>
      <Card surface="cream" padding="lg"><Text>Cream surface, lg padding</Text></Card>
    </Stack>
  ),
};

/** Cards reset tone to light, so they read correctly inside bordo bands. */
export const InsideBordo: Story = {
  render: () => (
    <Section tone="bordo" spacing="md" className="px-8">
      <ServiceCardSample />
    </Section>
  ),
};
