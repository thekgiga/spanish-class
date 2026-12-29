import type { Meta, StoryObj } from '@storybook/react';
import { CalendarDays, GraduationCap } from 'lucide-react';
import { ArticleAsideCta, ArticleLayout } from './ArticleLayout';
import { MarkdownProse, ProseSkeleton } from './MarkdownProse';
import { withSectionFrame } from './_story';

const SAMPLE = `Studiranje u Španiji pruža brojne mogućnosti, ali proces upisa zahteva **pažljivo planiranje** i [poznavanje procedura](/elite-guide/unedasiss).

## Šta je važno uraditi pre prijave?

1. Odabrati oblast interesovanja i odgovarajući studijski program.

2. Napraviti uži izbor univerziteta koji nude željeni smer.

3. Proveriti uslove za prijem međunarodnih kandidata.

### 1. Uzrast i struktura programa

U budžet je zato potrebno uključiti:

- godišnju školarinu;
- smeštaj i komunalne troškove;
- gradski prevoz.

**Dobar izbor univerziteta podrazumeva i realno planiranje studentskog budžeta.**

> Najviše sam naučila onda kada sam morala sama da se snađem.

## Ukratko

UNEDasiss je važan deo procesa upisa, ali ne postoji univerzalna procedura koja odgovara svima.

---

## Pravi koraci počinju pravim informacijama

Elite Education pomaže kandidatima da se upoznaju sa zahtevima univerziteta.`;

const meta: Meta<typeof ArticleLayout> = {
  title: 'Elite/Sections/ArticleLayout',
  component: ArticleLayout,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof ArticleLayout>;

const base = {
  breadcrumbLabel: 'Elite Guide',
  breadcrumbs: [{ label: 'Početna', to: '/' }, { label: 'Elite Guide', to: '/elite-guide' }, { label: 'Kako upisati fakultet u Španiji?' }],
  eyebrow: 'Studiranje u Španiji',
  title: 'Kako upisati fakultet u Španiji?',
  lead: 'Proces upisa uključuje izbor studijskog programa, proveru uslova za prijem, pripremu dokumentacije i praćenje rokova.',
  readingTime: { minutes: 2, label: '2 min čitanja' },
  aside: (
    <ArticleAsideCta
      eyebrow="Usluge"
      icon={GraduationCap}
      title="Studije u Španiji"
      body="Od prve ideje do upisa."
      link={{ label: 'Saznajte više', to: '/services#studije' }}
      cta={{ label: 'Zakažite konsultaciju', to: '/contact', icon: CalendarDays }}
    />
  ),
  related: {
    title: 'Srodni članci',
    articles: [
      { id: 'unedasiss', to: '/elite-guide/unedasiss', title: 'Šta je UNEDasiss i kome je potreban?', linkLabel: 'Pročitajte članak', readingTime: { minutes: 1, label: '1 min čitanja' } },
      { id: 'pce-priprema', to: '/elite-guide/pce-priprema', title: 'Šta je PCE i kako se pripremiti?', linkLabel: 'Pročitajte članak' },
    ],
  },
  cta: { title: 'Spremi za sledeći korak?', body: 'Zakažite besplatnu konsultaciju.', cta: { label: 'Zakažite konsultaciju', to: '/contact' } },
};

export const Default: Story = { args: { ...base, children: <MarkdownProse source={SAMPLE} /> } };
export const LanguageFallback: Story = {
  args: { ...base, notice: 'Ovaj članak je trenutno dostupan na srpskom.', children: <MarkdownProse source={SAMPLE} /> },
};
export const Loading: Story = { args: { ...base, children: <ProseSkeleton label="Učitavanje…" /> } };
