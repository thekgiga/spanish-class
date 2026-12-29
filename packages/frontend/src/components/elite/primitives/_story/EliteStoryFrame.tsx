/* Storybook-only helpers for the Elite library. Not exported from the barrel. */
import type { ComponentType } from 'react';
import { MemoryRouter } from 'react-router-dom';
import '@fontsource-variable/source-serif-4/opsz.css';
import '@fontsource-variable/source-serif-4/opsz-italic.css';
import '@fontsource-variable/source-sans-3/wght.css';

/** Wraps every Elite story in `.ee-theme` (tokens + fonts) and a router (Link/NavLink). */
// Typed structurally (not via @storybook/react) so `tsc` passes without Storybook installed.
export const withEliteTheme = (Story: ComponentType) => (
  <MemoryRouter>
    <div className="ee-theme p-8">
      <Story />
    </div>
  </MemoryRouter>
);
