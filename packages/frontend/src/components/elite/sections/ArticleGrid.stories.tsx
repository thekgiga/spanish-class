import type { Meta, StoryObj } from '@storybook/react';
import { GraduationCap } from 'lucide-react';
import { ArticleGrid, type ArticleGridItem } from './ArticleGrid';
import { ArticleCard } from './ArticleCard';
import { Section } from '../layout/Section';
import { Container } from '../layout/Container';
import { withSectionFrame } from './_story';

const card = (id: string, title: string, minutes?: number): ArticleGridItem => ({
  id,
  to: `/elite-guide/${id}`,
  title,
  excerpt: 'Proces upisa uključuje izbor studijskog programa, proveru uslova za prijem, pripremu dokumentacije i praćenje rokova.',
  readingTime: minutes ? { minutes, label: `${minutes} min čitanja` } : undefined,
  linkLabel: 'Pročitajte članak',
});

const meta: Meta<typeof ArticleGrid> = {
  title: 'Elite/Sections/ArticleGrid',
  component: ArticleGrid,
  decorators: [
    (Story) => (
      <Section tone="white">
        <Container>
          <Story />
        </Container>
      </Section>
    ),
    withSectionFrame,
  ],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof ArticleGrid>;

export const ThemeGroup: Story = {
  args: {
    title: 'Studiranje u Španiji',
    description: 'Za buduće studente koji prolaze kroz upis, UNEDasiss i prijemne ispite.',
    icon: GraduationCap,
    articles: [
      card('upis-fakulteta', 'Kako upisati fakultet u Španiji?', 2),
      card('unedasiss', 'Šta je UNEDasiss i kome je potreban?', 1),
      card('pce-priprema', 'Šta je PCE i kako se pripremiti?', 1),
    ],
  },
};

export const WithFeatured: Story = {
  args: {
    articles: [
      { ...card('zasto-elite-education', 'Zašto sam pokrenula Elite Education?', 3), variant: 'featured' },
      card('prvi-jezicki-kamp', 'Šta treba da znate pre prvog odlaska na jezički kamp?', 2),
      card('pet-stvari-spanija', 'Pet stvari koje ćete primetiti tek kada provedete više vremena u Španiji'),
      card('prvi-boravak-madrid', 'Šta me je Madrid naučio o životu u inostranstvu', 3),
    ],
  },
};

export const Compact: Story = {
  args: { ...ThemeGroup.args, title: 'Srodni članci', icon: undefined, description: undefined, level: 2, compact: true },
};

/** Single card with a theme tag. */
export const SingleCard: Story = {
  render: () => (
    <div className="max-w-md">
      <ArticleCard {...card('upis-fakulteta', 'Kako upisati fakultet u Španiji?', 2)} tag="Studiranje u Španiji" tagIcon={GraduationCap} />
    </div>
  ),
};
