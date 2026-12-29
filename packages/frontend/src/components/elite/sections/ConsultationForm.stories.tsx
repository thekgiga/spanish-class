import type { Meta, StoryObj } from '@storybook/react';
import { ConsultationForm } from './ConsultationForm';
import { ContactSection } from './ContactSection';
import { Card } from '../primitives/Card';
import { withSectionFrame } from './_story';

const meta: Meta<typeof ConsultationForm> = {
  title: 'Elite/Sections/ConsultationForm',
  component: ConsultationForm,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof ConsultationForm>;

const inCard: Story['decorators'] = [
  (Story) => (
    <div className="bg-ee-cream p-8">
      <Card surface="white" padding="lg" className="mx-auto max-w-3xl">
        <Story />
      </Card>
    </div>
  ),
];

export const Default: Story = { decorators: inCard };
export const ServicePreselected: Story = { decorators: inCard, args: { preselectedService: 'spanski' } };
/** Submission rejects → inline error alert with retry (fill step 3 and submit). */
export const SubmitError: Story = {
  decorators: inCard,
  args: { preselectedService: 'studije', onSubmit: () => new Promise((_, reject) => setTimeout(() => reject(new Error('fail')), 600)) },
};

export const InContactSection: StoryObj<typeof ContactSection> = {
  render: () => (
    <ContactSection
      label="Zakažite konsultaciju"
      asideTitle="Kontakt informacije"
      reassuranceTitle="Šta možete da očekujete"
      reassurance={['Pažljivo čitamo svaki upit i odgovaramo lično.', 'Zajedno definišemo Vaš cilj i sledeće korake.']}
    />
  ),
};
