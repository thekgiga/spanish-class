import type { Meta, StoryObj } from '@storybook/react';
import i18next from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { ArrowLink } from './ArrowLink';
import { CheckList } from './CheckList';
import { Heading } from './Heading';
import { Logo } from './Logo';
import { PullQuote } from './PullQuote';
import { ReadingTime } from './ReadingTime';
import { TransEm } from './TransEm';
import { Section } from '../layout/Section';
import { Stack } from '../layout/Stack';
import { Cluster } from '../layout/Cluster';
import { withEliteTheme } from './_story/EliteStoryFrame';

const storyI18n = i18next.createInstance();
void storyI18n.use(initReactI18next).init({
  lng: 'sr',
  resources: {
    sr: {
      home: {
        ee: { services: { title: 'Od <em>prvog koraka</em> do novih mogućnosti — uz znanje, smernice i podršku.' } },
      },
    },
  },
  interpolation: { escapeValue: false },
});

const meta: Meta = {
  title: 'Elite/Primitives/Content',
  decorators: [withEliteTheme],
};
export default meta;
type Story = StoryObj;

export const ArrowLinks: Story = {
  render: () => (
    <Stack gap="lg">
      <ArrowLink href="#">Saznajte više</ArrowLink>
      <ArrowLink to="/services#studije">Saznajte više (router)</ArrowLink>
      <Section tone="bordo" spacing="sm" className="px-8">
        <ArrowLink href="#">Saznajte više</ArrowLink>
      </Section>
    </Stack>
  ),
};

export const CheckLists: Story = {
  render: () => (
    <Cluster gap="xl" align="start">
      <CheckList items={['Izbor fakulteta', 'Priprema dokumentacije', 'Prijava na fakultet']} />
      <CheckList marker="dot" items={['Nivoi A1–C1', 'Individualni i grupni časovi', 'Priprema za DELE i SIELE']} />
      <Section tone="bordo" spacing="sm" className="px-8">
        <CheckList items={['Izbor programa i destinacije', 'Odabir smeštaja', 'Prijava i dokumentacija']} />
      </Section>
    </Cluster>
  ),
};

export const Logos: Story = {
  render: () => (
    <Stack gap="lg">
      <Logo linked linkLabel="Početna" />
      <Section tone="bordo-deep" spacing="sm" className="px-8">
        <Logo height={64} />
      </Section>
    </Stack>
  ),
};

export const ReadingTimes: Story = {
  render: () => (
    <Stack gap="md">
      <ReadingTime minutes={2} label="2 min čitanja" />
      <ReadingTime minutes={5} label="5 min čitanja" withIcon={false} />
    </Stack>
  ),
};

export const PullQuotes: Story = {
  render: () => (
    <Stack gap="2xl" className="max-w-3xl">
      <PullQuote cite="O nama">
        Ne želimo da budemo samo mesto na koje dolazite po informacije. Želimo da budemo Vaša podrška kroz ceo proces.
      </PullQuote>
      <PullQuote align="left" size="sm">Španija je bliža kada znate odakle da počnete.</PullQuote>
      <Section tone="bordo" spacing="md" className="px-8">
        <PullQuote cite="Elite Education">Znanje jezika otvara vrata.</PullQuote>
      </Section>
    </Stack>
  ),
};

/** i18n strings with `<em>` → italic accent via <TransEm>. */
export const TransEmInHeading: Story = {
  render: () => (
    <I18nextProvider i18n={storyI18n}>
      <Stack gap="xl">
        <Heading level={2} align="center">
          <TransEm i18nKey="home:ee.services.title" />
        </Heading>
        <Section tone="bordo" spacing="sm" className="px-8">
          <Heading level={2} align="center">
            <TransEm i18nKey="home:ee.services.title" />
          </Heading>
        </Section>
      </Stack>
    </I18nextProvider>
  ),
};
