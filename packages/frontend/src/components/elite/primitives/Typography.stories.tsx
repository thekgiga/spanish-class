import type { Meta, StoryObj } from '@storybook/react';
import { Heading } from './Heading';
import { DisplayTitle } from './DisplayTitle';
import { Eyebrow } from './Eyebrow';
import { Text } from './Text';
import { SectionHeader } from './SectionHeader';
import { Section } from '../layout/Section';
import { Stack } from '../layout/Stack';
import { withEliteTheme } from './_story/EliteStoryFrame';

const meta: Meta = {
  title: 'Elite/Primitives/Typography',
  decorators: [withEliteTheme],
};
export default meta;
type Story = StoryObj;

export const HeadingScale: Story = {
  render: () => (
    <Stack gap="lg">
      <Heading level={1}>Znanje otvara vrata.</Heading>
      <Heading level={2}>
        Od <em>prvog koraka</em> do novih mogućnosti — uz znanje, smernice i podršku.
      </Heading>
      <Heading level={2} variant="display-md" italic>Planirate Španiju? Pitajte sve što Vas zanima.</Heading>
      <Heading level={3}>Studije u Španiji</Heading>
      <Heading level={4}>Od prve ideje do upisa.</Heading>
      <Heading level={2} accent="bordo">
        Naš pristup <em>čini razliku.</em>
      </Heading>
    </Stack>
  ),
};

export const HeroTitleOnBordo: Story = {
  render: () => (
    <Section tone="bordo" spacing="md" className="px-8">
      <Stack gap="lg" className="max-w-2xl">
        <DisplayTitle line1="Znanje otvara vrata." line2="Mi Vam pokazujemo put." />
        <Text variant="lead">
          Elite Education povezuje obrazovanje, jezičko usavršavanje i međunarodne mogućnosti, pružajući
          individualno savetovanje i podršku pri ostvarivanju akademskih ciljeva u Španiji.
        </Text>
      </Stack>
    </Section>
  ),
};

export const Eyebrows: Story = {
  render: () => (
    <Stack gap="xl">
      <Eyebrow rules align="center">Naše usluge</Eyebrow>
      <Eyebrow>Zašto Elite Education?</Eyebrow>
      <Section tone="bordo" spacing="sm" className="px-8">
        <Stack gap="md">
          <Eyebrow>Španija iz prve ruke</Eyebrow>
          <Eyebrow tone="champagne" rules align="center">Elite Guide</Eyebrow>
        </Stack>
      </Section>
    </Stack>
  ),
};

export const TextVariants: Story = {
  render: () => (
    <Stack gap="md" className="max-w-xl">
      <Text variant="lead">Lead — Verujemo da obrazovanje otvara mogućnosti, a pravi izbor oblikuje budućnost.</Text>
      <Text>Body — Odabir studija koji odgovara Vašim interesovanjima, ciljevima i mogućnostima.</Text>
      <Text tone="muted">Muted — Programi prilagođeni Vašem nivou, potrebama i planovima.</Text>
      <Text variant="small">Small — 2 min čitanja</Text>
    </Stack>
  ),
};

export const SectionHeaders: Story = {
  render: () => (
    <Stack gap="2xl">
      <SectionHeader
        eyebrow="Naše usluge"
        title={<>Od <em>prvog koraka</em> do novih mogućnosti — uz znanje, smernice i podršku.</>}
      />
      <SectionHeader align="left" eyebrow="Zašto Elite Education?" title="Naš pristup čini razliku." />
      <Section tone="bordo" spacing="md" className="px-8">
        <SectionHeader
          eyebrow="Kako radimo"
          title={<>Vaš cilj. <em>Naš plan.</em></>}
          lead="Razgovaramo, usmeravamo, pripremamo i podržavamo."
        />
      </Section>
    </Stack>
  ),
};
