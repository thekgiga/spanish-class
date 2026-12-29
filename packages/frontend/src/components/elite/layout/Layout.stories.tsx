import type { Meta, StoryObj } from '@storybook/react';
import { Container } from './Container';
import { Section } from './Section';
import { Stack } from './Stack';
import { Cluster } from './Cluster';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';
import { Button } from '../primitives/Button';
import { withEliteTheme } from '../primitives/_story/EliteStoryFrame';

const meta: Meta<typeof Section> = {
  title: 'Elite/Layout/Section',
  component: Section,
  decorators: [withEliteTheme],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    tone: { control: 'select', options: ['cream', 'white', 'bordo', 'bordo-deep'] },
    spacing: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
  },
};
export default meta;
type Story = StoryObj<typeof Section>;

const Body = () => (
  <Container>
    <Stack gap="md">
      <Heading level={2}>
        Mogućnosti počinju <em>dobrim izborom.</em>
      </Heading>
      <Text className="max-w-2xl">
        Verujemo da obrazovanje otvara mogućnosti, a pravi izbor oblikuje budućnost.
      </Text>
      <Cluster gap="md">
        <Button>Zakažite konsultaciju</Button>
        <Button variant="outline">O nama</Button>
      </Cluster>
    </Stack>
  </Container>
);

export const Tones: Story = {
  render: () => (
    <>
      <Section tone="cream"><Body /></Section>
      <Section tone="white"><Body /></Section>
      <Section tone="bordo"><Body /></Section>
      <Section tone="bordo-deep" spacing="sm"><Body /></Section>
    </>
  ),
};

export const Playground: Story = {
  args: { tone: 'bordo', spacing: 'md' },
  render: (args) => (
    <Section {...args}>
      <Body />
    </Section>
  ),
};

export const ContainerSizes: Story = {
  render: () => (
    <Stack gap="md">
      {(['narrow', 'default', 'wide'] as const).map((size) => (
        <Container key={size} size={size}>
          <div className="rounded-ee-sm border border-ee-line bg-ee-white p-4 font-ee-sans text-ee-small">
            Container size=&quot;{size}&quot;
          </div>
        </Container>
      ))}
    </Stack>
  ),
};
