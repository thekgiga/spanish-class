import type { Meta, StoryObj } from '@storybook/react';
import { BookOpen, GraduationCap, Tent } from 'lucide-react';
import { PathwayCards } from './PathwayCards';
import { withSectionFrame } from './_story';

const meta: Meta<typeof PathwayCards> = {
  title: 'Elite/Sections/PathwayCards',
  component: PathwayCards,
  decorators: [withSectionFrame],
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof PathwayCards>;

export const Default: Story = {
  args: {
    title: 'Odakle biste želeli da počnete?',
    items: [
      { id: 'study', icon: GraduationCap, title: 'Želim da studiram u Španiji', description: 'Fakulteti, upis i prijemni ispiti.', to: '/elite-guide#guide-study' },
      { id: 'language', icon: BookOpen, title: 'Želim da učim španski', description: 'Nivoi, sertifikati i odakle krenuti.', to: '/elite-guide#guide-language' },
      { id: 'camps', icon: Tent, title: 'Roditelj sam i istražujem jezičke kampove', description: 'Sve o programima, uzrastu, smeštaju i organizaciji.', to: '/elite-guide#price-i-iskustva' },
    ],
  },
};
