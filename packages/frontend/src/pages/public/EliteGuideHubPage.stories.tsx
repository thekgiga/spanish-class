/**
 * Elite Guide page stories — hub (/elite-guide) and article (/elite-guide/:slug).
 * The pages only compose @/components/elite sections (HeroSplit, IntroStatement,
 * PathwayCards, ArticleGrid/ArticleCard, ArticleLayout + MarkdownProse,
 * FeatureBanner); per-section stories live under Elite/Sections/*. Header and
 * footer come from PublicLayout and are not part of the pages.
 */
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import { HelmetProvider } from 'react-helmet-async';
import i18n from '@/lib/i18n';
import { EliteGuideHubPage } from '@/pages/public/EliteGuideHubPage';
import { EliteGuideArticlePage } from '@/pages/public/EliteGuideArticlePage';
import '@fontsource-variable/source-serif-4/opsz.css';
import '@fontsource-variable/source-serif-4/opsz-italic.css';
import '@fontsource-variable/source-sans-3/wght.css';

function Wrapper({ path, children }: { path: string; children: ReactNode }) {
  return (
    <HelmetProvider>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={[path]}>
          <div className="ee-theme">{children}</div>
        </MemoryRouter>
      </I18nextProvider>
    </HelmetProvider>
  );
}

const meta: Meta<typeof EliteGuideHubPage> = {
  title: 'Pages/Public/EliteGuide',
  component: EliteGuideHubPage,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof EliteGuideHubPage>;

const hub = (Story: () => JSX.Element) => (
  <Wrapper path="/elite-guide">
    <Story />
  </Wrapper>
);

/** Hub at the 1536px reference width. */
export const HubDesktop: Story = { decorators: [hub] };

export const HubMobile: Story = {
  decorators: [hub],
  globals: { viewport: { value: 'mobile1' } },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};

const article = (slug: string) => () => (
  <Wrapper path={`/elite-guide/${slug}`}>
    <Routes>
      <Route path="/elite-guide/:slug" element={<EliteGuideArticlePage />} />
    </Routes>
  </Wrapper>
);

/** Numbered checklist (ordered list from blank-line-separated "1." paragraphs) + closing note. */
export const ArticleNumberedList: Story = { render: article('upis-fakulteta') };

/** Bold city callouts, bullet checklist, highlight line, closing section. */
export const ArticleCosts: Story = { render: article('troskovi-studija') };

/** "Ukratko" summary callout. */
export const ArticleSummary: Story = { render: article('unedasiss') };

/** Unknown slug → not-found state with suggestions. */
export const ArticleNotFound: Story = { render: article('does-not-exist') };
