import type { Meta, StoryObj } from '@storybook/react';
import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { Button } from './Button';
import { Section } from '../layout/Section';
import { Cluster } from '../layout/Cluster';
import { withEliteTheme } from './_story/EliteStoryFrame';

const meta: Meta<typeof Button> = {
  title: 'Elite/Primitives/Button',
  component: Button,
  decorators: [withEliteTheme],
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['gold', 'outline-light', 'outline-dark', 'bordo', 'outline'] },
    shape: { control: 'inline-radio', options: ['rounded', 'pill'] },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
  },
  args: { children: 'Zakažite konsultaciju' },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Gold: Story = { args: { variant: 'gold', size: 'lg', leadingIcon: CalendarDays, trailingArrow: true } };
export const OutlineDark: Story = { args: { variant: 'outline-dark', children: 'O nama' } };
export const Bordo: Story = { args: { variant: 'bordo', children: 'Kako izgleda saradnja', trailingArrow: true } };

/** Mock: header CTA (gold pill), hero CTAs (rounded lg), banner (outline-light pill). */
export const OnBordo: Story = {
  render: () => (
    <Section tone="bordo" spacing="sm" className="px-8">
      <Cluster gap="lg">
        <Button shape="pill" leadingIcon={CalendarDays}>Zakažite konsultaciju</Button>
        <Button size="lg" leadingIcon={CalendarDays} trailingArrow>Zakažite konsultaciju</Button>
        <Button size="lg" variant="outline-light">Istražite naše usluge</Button>
        <Button shape="pill" variant="outline" trailingArrow>Saznajte više</Button>
      </Cluster>
    </Section>
  ),
};

export const AsRouterLink: Story = {
  render: () => (
    <Button asChild size="lg" leadingIcon={CalendarDays} trailingArrow>
      <Link to="/contact">Zakažite konsultaciju</Link>
    </Button>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
