/**
 * HomePage stories — Elite Education landing page (plan §4.1).
 * The page only composes @/components/elite sections; the per-section stories
 * live under Elite/Sections/*. These stories give the full-page composition in
 * the i18n + router + .ee-theme context (header/footer come from PublicLayout
 * and are not part of the page).
 */
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import { HelmetProvider } from 'react-helmet-async';
import i18n from '@/lib/i18n';
import { HomePage } from '@/pages/public/HomePage';
import '@fontsource-variable/source-serif-4/opsz.css';
import '@fontsource-variable/source-serif-4/opsz-italic.css';
import '@fontsource-variable/source-sans-3/wght.css';

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <HelmetProvider>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <div className="ee-theme">{children}</div>
        </MemoryRouter>
      </I18nextProvider>
    </HelmetProvider>
  );
}

const meta: Meta<typeof HomePage> = {
  title: 'Pages/Public/HomePage',
  component: HomePage,
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => <Wrapper><Story /></Wrapper>],
};

export default meta;
type Story = StoryObj<typeof HomePage>;

/** 1536px reference width (mock). */
export const Desktop: Story = {};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet' } },
  parameters: { viewport: { defaultViewport: 'tablet' } },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1' } },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
