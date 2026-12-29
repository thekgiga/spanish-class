import type { Meta, StoryObj } from '@storybook/react';
import { BookOpen, GraduationCap } from 'lucide-react';
import { ServiceDetail, ServiceMediaPlaceholder } from './ServiceDetail';
import { withSectionFrame } from './_story';

const meta: Meta<typeof ServiceDetail> = {
  title: 'Elite/Sections/ServiceDetail',
  component: ServiceDetail,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof ServiceDetail>;

const args = {
  id: 'studije',
  numeral: '01',
  icon: GraduationCap,
  title: 'Studije u Španiji',
  tagline: 'Od prve ideje do upisa.',
  intro: ['Planiranje studija u inostranstvu ne mora biti komplikovano. Pomažemo Vam da pronađete odgovarajući fakultet i prođete kroz svaki korak prijave.'],
  bullets: ['Izbor univerziteta i studijskog programa', 'Analiza uslova upisa', 'Informacije o troškovima i rokovima', 'PCE i UNEDasiss procedura', 'Priprema dokumentacije i prijava'],
  closing: 'Ne postoji jedan put za sve. Zato tražimo onaj koji odgovara Vama.',
  cta: { label: 'Zakažite konsultaciju', to: '/contact' },
};

export const MediaRight: Story = { args };
export const MediaLeft: Story = {
  args: { ...args, id: 'spanski', numeral: '02', icon: BookOpen, title: 'Španski jezik', reverse: true, tone: 'white' },
};
export const WithoutMedia: Story = { args: { ...args, media: null } };
export const MediaPlaceholder: StoryObj<typeof ServiceMediaPlaceholder> = {
  render: () => (
    <div className="max-w-md p-8">
      <ServiceMediaPlaceholder icon={GraduationCap} />
    </div>
  ),
};
