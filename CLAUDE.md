# spanish-class Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-06-24

## Active Technologies
- TypeScript 5.4+ (ES2020), React 18 (011-premium-education-ui-redesign)
- N/A (UI-only changes) (011-premium-education-ui-redesign)

- TypeScript 5.4+ (Node.js 18+ for backend, ES2020 for frontend)
- Prisma ORM (Database schema and migrations)
- React + Vite (Frontend)
- Express.js (Backend API)

## Project Structure

```text
spanish-class/
├── packages/
│   ├── backend/          - Express API server
│   ├── frontend/         - React frontend
│   └── shared/           - Shared types and utilities
├── scripts/              - All automation scripts (organized by function)
│   ├── build/           - Build and packaging scripts
│   ├── deploy/          - Deployment automation
│   ├── database/        - Database migration and initialization
│   └── README.md        - Comprehensive scripts documentation
├── docs/                - Project documentation
├── specs/               - Feature specifications
└── e2e/                 - End-to-end tests
```

## Scripts Organization

**IMPORTANT:** All automation scripts are located in `/scripts/` directory, organized by function.

### Script Categories

- **`scripts/build/`** - Build and packaging operations
  - `build-deploy-package.sh` - Creates deployment packages for backend/frontend

- **`scripts/deploy/`** - Deployment automation
  - `deploy-dev.sh` - Deploy to development environment
  - `deploy-prod.sh` - Deploy to production environment
  - `deploy.sh` - Generic deployment script
  - `deploy-multi.sh` - Multi-environment deployment

- **`scripts/database/`** - Database operations
  - `init-remote-db-dev.sh` - Initialize/reset development database
  - `migrate-remote-dev.sh` - Apply migrations to development
  - `migrate-remote-prod.sh` - Apply migrations to production

**Documentation:** See `scripts/README.md` for detailed usage, safety levels, and decision trees.

## Development Rules

### Script Management

1. **All new scripts MUST be placed in `/scripts/{category}/`**
   - Choose appropriate category: build, deploy, or database
   - Follow naming convention: `{action}-{target}.sh`
   - Examples: `backup-database.sh`, `deploy-staging.sh`

2. **Script Requirements**
   - Include descriptive header comments
   - Use absolute paths or proper working directory handling
   - Add safety confirmations for destructive operations
   - Use colored output (GREEN=success, RED=danger, YELLOW=warning)
   - Provide clear error messages
   - Exit with non-zero code on failures

3. **Documentation**
   - Document new scripts in `scripts/README.md`
   - Include purpose, usage, prerequisites, safety level
   - Add to decision tree if applicable
   - Update this file (CLAUDE.md) if adding new categories

### Environment Configuration

**System:** Backend uses `ENV` variable to load environment-specific configs from `config/` directory.

**Structure:**
```
config/
├── local/.env    # Local development (ENV=local)
├── dev/.env      # Dev server (ENV=dev)
├── prod/.env     # Production (ENV=prod)
└── templates/    # Templates for generating configs
```

**Local Development Workflow:**
```bash
# Initial setup (once)
cp config/templates/.env.local.template config/local/.env
nano config/local/.env  # Fill in actual values

# Daily development
npm run dev  # Automatically uses ENV=local → config/local/.env
```

**Deployment Workflow:**
```bash
# Initial setup (once per environment)
cp config/templates/.env.dev.template config/dev/.env
nano config/dev/.env  # Fill in actual values

# Deploy (configs copied automatically)
./scripts/build/build-deploy-package.sh
./scripts/deploy/deploy-dev.sh  # Includes config/dev/.env automatically
./scripts/database/migrate-remote-dev.sh  # Only if schema changed
```

**Production:**
```bash
# Setup (once)
cp config/templates/.env.prod.template config/prod/.env
nano config/prod/.env  # Fill in actual values (different secrets!)

# Deploy (test in dev first!)
./scripts/deploy/deploy-prod.sh  # Includes config/prod/.env automatically
./scripts/database/migrate-remote-prod.sh  # EXTREME CAUTION!
```

**Key Points:**
- Configs are **never committed** to git (entire `config/` is git-ignored)
- Deployment scripts **automatically copy** the correct config
- Backend loads from `config/$ENV/.env` based on `ENV` variable
- NPM scripts set `ENV=local` for local development
- Deployment scripts set `ENV=dev` or `ENV=prod` on the server
- See `config/README.md` for detailed configuration documentation

### Database Operations

- **Local development:** Use `npx prisma migrate dev` in `packages/backend/`, or run via Docker: `docker compose exec backend /app/node_modules/.bin/prisma migrate deploy --schema=/app/packages/backend/prisma/schema.prisma`
- **Production deployments:** Backend container runs `prisma migrate deploy` on every start (see [packages/backend/docker/entrypoint.sh](packages/backend/docker/entrypoint.sh)). Just commit migration files; deploy applies them.
- **Migration files** live in `packages/backend/prisma/migrations/` and are tracked in git.

### Production Deployment (Hetzner + Docker)

**Current model** (feature [012-cloud-deployment-docker](specs/012-cloud-deployment-docker/spec.md)): single Hetzner Cloud VM running the full stack via `docker compose`, fronted by Cloudflare for DDoS/WAF/DNS. Encrypted off-box backups to Backblaze B2.

**Read first**:
- [STARTHERE.md](STARTHERE.md) — linear 13-step runbook for the first deploy
- [docs/operations/deployment.md](docs/operations/deployment.md) — day-to-day deploy + rollback commands
- [docs/operations/incident-response.md](docs/operations/incident-response.md) — 1-page playbook for outages
- [docs/operations/restore-runbook.md](docs/operations/restore-runbook.md) — disaster recovery procedures
- [docs/operations/follow-up-work.md](docs/operations/follow-up-work.md) — what's still outstanding (PR-3 hardening, operator setup)

**Key files**:
- [docker-compose.yml](docker-compose.yml) — production stack (Caddy + backend + worker + frontend + MySQL + Redis)
- [docker-compose.override.yml](docker-compose.override.yml) — local-dev overrides (HTTP, exposed DB ports)
- [packages/backend/Dockerfile](packages/backend/Dockerfile) — multi-stage Node 20 image, non-root, auto-migrates on start
- [packages/frontend/Dockerfile](packages/frontend/Dockerfile) — Vite build, dist seeded into shared volume
- [caddy/Caddyfile](caddy/Caddyfile) — TLS, security headers, /api proxy, SPA fallback
- [scripts/server/bootstrap.sh](scripts/server/bootstrap.sh) — idempotent Ubuntu hardening for fresh VMs
- [scripts/backup/](scripts/backup/) — encrypted off-box backup + restore
- [.github/workflows/deploy.yml](.github/workflows/deploy.yml) — CI → build → Trivy scan → auto-staging → gated manual production

**Cost model**: ~$12/mo (CX33 VM €8.49 + Hetzner backups €1.70 + Backblaze B2 < $0.30 + free monitoring tiers).

## Commands

```bash
# Development
npm run dev          # Start all packages in dev mode
npm test            # Run all tests
npm run lint        # Lint all packages

# Build
npm run build       # Build all packages

# Database (local)
cd packages/backend
npx prisma migrate dev        # Create and apply migration
npx prisma migrate status     # Check migration status
npx prisma studio            # Open Prisma Studio
```

## Internationalization (i18n)

**CRITICAL REQUIREMENT:** All user-facing text MUST be translated into all three supported languages.

### Supported Languages
- **English (en)** - Primary language
- **Serbian (sr)** - Secondary language
- **Spanish (es)** - Secondary language

### Translation Requirements

1. **Never hard-code user-facing text**
   - All UI strings, messages, labels, and content MUST use i18next translations
   - Use `useTranslation()` hook in React components
   - Use `t('namespace:key')` function for all text

2. **Add translations for ALL three languages**
   - When adding new text, update all three locale files simultaneously:
     - `packages/frontend/public/locales/en/{namespace}.json`
     - `packages/frontend/public/locales/sr/{namespace}.json`
     - `packages/frontend/public/locales/es/{namespace}.json`
   - Do not leave placeholder text in sr/es files
   - Provide proper translations or ask for help

3. **Translation namespace organization**
   ```
   public/locales/{lang}/
   ├── common.json       - App-wide: header, footer, buttons, errors, forms
   ├── auth.json         - Login, register, password reset
   ├── home.json         - Homepage: hero, features, stats, testimonials
   ├── about.json        - About & Contact pages
   ├── booking.json      - Booking flow: calendar, slot selection
   ├── dashboard.json    - Shared dashboard elements
   ├── student.json      - Student-specific features
   ├── admin.json        - Admin-specific features
   ├── professor.json    - Professor-specific features
   └── showcase.json     - Design showcase
   ```

4. **Key naming convention**
   - Use dot notation: `component.section.element`
   - Examples: `hero.title`, `button.submit`, `error.required`
   - Keep keys descriptive and hierarchical

5. **Email translations**
   - Backend email templates support i18n via React Email
   - Use `user.languagePreference` field to send emails in user's language
   - Email templates located in `packages/backend/emails/`

6. **Testing translations**
   - Test all three languages using the language switcher
   - Verify forms, errors, dates, and plurals in all languages
   - Check that emails are sent in the correct language

### Translation Workflow

**Adding new features:**
```tsx
// ❌ WRONG - Hard-coded text
<button>Submit Form</button>

// ✅ CORRECT - Using translations
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation('common');
  return <button>{t('button.submit')}</button>;
}
```

**Adding translation keys:**
```json
// packages/frontend/public/locales/en/common.json
{
  "button": {
    "submit": "Submit Form",
    "cancel": "Cancel"
  }
}

// packages/frontend/public/locales/sr/common.json
{
  "button": {
    "submit": "Pošalji formular",
    "cancel": "Otkaži"
  }
}

// packages/frontend/public/locales/es/common.json
{
  "button": {
    "submit": "Enviar formulario",
    "cancel": "Cancelar"
  }
}
```

## Code Style

- TypeScript 5.4+ (Node.js 18+ for backend, ES2020 for frontend)
- Follow standard TypeScript conventions
- Use ESLint for code quality
- Use Prettier for formatting (if configured)

## Recent Changes
- 2026-12-29: Elite Education public-site redesign — "Elite Education — Public Site Rules" replace the Vibrant España rules; `.ee-theme` + `elite.tokens.css`; reuse guards (`eslint.config.js` import rules, `check-elite-pages.mjs`, `check-elite-tokens.mjs`) and `compare-homepage-mock.mjs`.
- 2026-06-24: 012-cloud-deployment-docker — containerized stack (Docker Compose), Hetzner CX33 target, Cloudflare front, Backblaze B2 backups, CI/CD via GitHub Actions. cPanel deployment deprecated.
- 2026-03-02: Added i18n requirements - all new text must include en/sr/es translations
- 011-premium-education-ui-redesign: Added TypeScript 5.4+ (ES2020), React 18
- 2026-02-25: Organized all scripts into `/scripts/` directory with categories
- 2026-02-25: Created comprehensive scripts documentation in `scripts/README.md`

<!-- MANUAL ADDITIONS START -->

## Elite Education — Public Site Rules

Non-negotiables for every agent touching public pages. Added 2026-12-29; replaces the retired Vibrant España 2026 rules. Master plan: [docs/redesign/elite-education-redesign-plan.md](docs/redesign/elite-education-redesign-plan.md) (§13 = reuse governance).

1. **Scope.** All public-site visuals live under `.ee-theme` (root div of `PublicLayout.tsx`). **NEVER** edit `--ui-*` values, `ui-system.tokens.css` or `ui-system.tailwind.extend.cjs`; the authenticated app stays pixel-identical. Radix overlays render inline (portals escape `.ee-theme`); any portal container must carry `.ee-theme` explicitly.
2. **Tokens.** Raw hex/rgb/hsl values are legal **only** in `packages/frontend/src/styles/elite.tokens.css`. Everywhere else use `ee-*` Tailwind classes (`bg-ee-bordo`, `text-ee-ink`, `font-ee-serif`, `rounded-ee-lg`, `shadow-ee-card`…) or `rgb(var(--ee-*))`. No arbitrary values (`[17px]`, `[#…]`): add a token.
3. **Palette.**

   | Token | Hex | Role |
   |---|---|---|
   | `ee-bordo` | #891526 | Primary brand: hero gradient, bands, headings/links on cream, numerals, icons |
   | `ee-bordo-deep` | #650D1C | Header bar, gradient dark stop, text on gold buttons, bordo hover |
   | `ee-terracotta` | #D65B45 | Hero haze, hover/active accents, small decorative highlights |
   | `ee-champagne` | #D5B16D | Primary CTA fill, italic accent on dark, hairlines, active nav underline |
   | `ee-cream` | #F8F5F0 | Page canvas, dropdown panels, text on dark |
   | `ee-white` | #FFFFFF | Card surfaces |
   | `ee-ink` | #292629 | Body and heading text on light |

4. **Contrast.** Champagne is **never** text on light grounds (1.9:1, decoration only). Terracotta as text on light only at ≥24px, or ≥18.7px bold (3.5:1). Body text never directly on the hero photo/gradient. Focus ring: 2px bordo on light, 2px champagne on dark, 2px offset, always visible. Touch targets ≥44px. Pairs are enforced by `check-token-contrast.mjs`.
5. **Compose, don't style.** Public pages import **only** from the barrel `@/components/elite` (no `@/components/marketing/*`, `@/components/ui/*`, old `layout/Header|Footer|MobileNav`, or deep `@/components/elite/*/…` imports). Page `className`s are layout-only (grid/flex/gap/spacing/sizing). Need something new? **Extend the library first**: component or `cva` variant + Storybook story under `Elite/*`, then use it. No page-local UI; if two blocks share ~70% of their structure, it is one component with a variant.
6. **Content from configs.** Repeated content (services, navigation, values, process steps, FAQ, CTA targets) comes from typed configs in `src/components/elite/config/`; dropdowns, menus, cards, pages and the footer all render from the same entry.
7. **Motion.** Quiet: dropdowns 160ms fade + 4px rise, card lift 200ms, one hero fade-up. Every animation has a `prefers-reduced-motion` static fallback; nothing loops.
8. **Performance.** LCP < 2.0s (4G), CLS < 0.05, public-route JS ≤ +25 kB gzip. Fonts self-hosted (Source Serif 4 + Source Sans 3 variable, latin-ext, `font-display: swap`). Images via `<picture>` AVIF/WebP with width/height.
9. **i18n.** Every string in sr + en + es simultaneously (sr is the source copy from the PDF). Italic emphasis via `<Trans>` + `<em>`.
10. **Verify and track.**
    - `node scripts/uiux/check-ui-system.mjs` (contrast incl. elite pairs, changed-line guardrails, stories, `check-elite-tokens.mjs`, `check-elite-pages.mjs`) and `node scripts/uiux/frontend-verify.mjs`
    - `cd packages/frontend && npm run lint && npx tsc --noEmit`
    - Homepage vs mock: `node scripts/uiux/compare-homepage-mock.mjs [--state=dropdown-usluge|dropdown-guide]` (target ≤3% outside masks at 1536×1024)
    - When a page is rebuilt on the library, append it to `scripts/uiux/elite-migrated-pages.json` (one list, read by ESLint and the page guard)
    - Screenshots at 390/768/1280/1536; 17 baseline E2E tests stay green
    - Append `EE-0xx` rows to `docs/redesign/implementation-matrix.csv`; current phase in `docs/redesign/current-phase.md`

<!-- MANUAL ADDITIONS END -->
