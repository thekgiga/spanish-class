import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { BookOpen, Compass, GraduationCap, Plane } from 'lucide-react';
import { Field } from './Field';
import { TextInput, TextArea, Select } from './controls';
import { Checkbox } from './Checkbox';
import { ChoiceCardGroup } from './ChoiceCard';
import { FormProgress, FormAlert } from './FormProgress';
import { withEliteTheme } from '../_story/EliteStoryFrame';

const meta: Meta = {
  title: 'Elite/Primitives/Forms',
  decorators: [withEliteTheme],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

const frame = 'mx-auto flex max-w-xl flex-col gap-6 bg-ee-cream p-8';

export const TextFields: Story = {
  render: () => (
    <div className={frame}>
      <Field label="Ime i prezime" required>
        <TextInput autoComplete="name" />
      </Field>
      <Field label="Email adresa" required error="Unesite ispravnu email adresu">
        <TextInput type="email" defaultValue="marko@" />
      </Field>
      <Field label="Poruka (opcionalno)" aside="0/500" hint="Najviše 500 karaktera.">
        <TextArea maxLength={500} />
      </Field>
      <Field label="Usluga">
        <Select defaultValue="studije">
          <option value="studije">Studije u Španiji</option>
          <option value="spanski">Španski jezik</option>
        </Select>
      </Field>
      <Field label="Onemogućeno">
        <TextInput disabled defaultValue="Slanje..." />
      </Field>
    </div>
  ),
};

const services = [
  { value: 'studije', label: 'Studije u Španiji', icon: GraduationCap },
  { value: 'spanski', label: 'Španski jezik', icon: BookOpen },
  { value: 'kampovi', label: 'Jezički kampovi i obrazovni programi', icon: Plane },
  { value: 'konsultacije', label: 'Konsultacije za Španiju', icon: Compass },
];

export const ChoiceCards: Story = {
  render: function Render() {
    const [one, setOne] = useState('studije');
    const [many, setMany] = useState<string[]>(['spanski']);
    return (
      <div className={frame}>
        <ChoiceCardGroup name="service" legend="Koja usluga Vas zanima?" options={services} value={one} onChange={setOne} />
        <ChoiceCardGroup
          type="checkbox"
          name="goals"
          legend="Ciljevi (više izbora)"
          options={services}
          value={many}
          onChange={setMany}
          error="Izaberite bar jedan cilj"
        />
        <ChoiceCardGroup
          name="pace"
          legend="Tempo"
          size="sm"
          options={[
            { value: 'basic', label: 'Redovan tempo' },
            { value: 'intensive', label: 'Intenzivno' },
          ]}
          value="basic"
          onChange={() => undefined}
        />
      </div>
    );
  },
};

export const ConsentAndProgress: Story = {
  render: () => (
    <div className={frame}>
      <FormProgress label="Napredak" steps={['Ciljevi', 'Usluga', 'Kontakt']} current={1} formatStep={(i, n) => `Korak ${i + 1} od ${n}`} />
      <Checkbox label="Saglasan/a sam da me kontaktirate u vezi ovog upita" />
      <Checkbox label="Saglasan/a sam da me kontaktirate u vezi ovog upita" error="Potrebna je Vaša saglasnost za nastavak" />
      <FormAlert title="Upit nije poslat">Došlo je do greške. Pokušajte ponovo.</FormAlert>
      <FormAlert tone="info">Polja označena zvezdicom (*) su obavezna.</FormAlert>
    </div>
  ),
};
