# UI/UX Validation Scripts

## Changed-line guardrails

```bash
node scripts/uiux/check-frontend-guardrails.mjs
```

The scanner inspects only added lines/new files so legacy code can be migrated incrementally.

CI can compare against a base SHA:

```bash
node scripts/uiux/check-frontend-guardrails.mjs --base "$BASE_SHA"
```

## Full frontend verification

```bash
node scripts/uiux/frontend-verify.mjs
```

This runs guardrails, frontend typecheck, lint, and build. When frontend source changed, it also requires an implementation-matrix update and a task evidence file.

`check-ui-system.mjs` aggregates: token contrast (app + Elite pairs), changed-line guardrails, canonical story coverage, and the two Elite guards below. `frontend-verify.mjs` runs it first.

## Elite Education public-site guards

Rules: root `CLAUDE.md` § "Elite Education — Public Site Rules". Plan: `docs/redesign/elite-education-redesign-plan.md` §9 and §13. All guards are **read-only** (safety: safe).

### Migrated-pages list (one list for every tool)

`scripts/uiux/elite-migrated-pages.json` → `pages: [...]`, paths relative to `packages/frontend`. Read by `packages/frontend/eslint.config.js` and `check-elite-pages.mjs`.
When a wave rebuilds a page on the library, it appends the path, e.g. `"src/pages/public/HomePage.tsx"`, then runs lint + the page guard. An entry ending in `/**` covers a directory (P8 sets `"src/pages/public/**"`).

ESLint then blocks, in listed pages: `@/components/marketing/*`, `@/components/ui/*`, `@/components/layout/Header|Footer|MobileNav`, and any deep `@/components/elite/<sub>` import (barrel only). In `src/components/elite/**`: `@/components/marketing/*` and `@/components/ui/*` (alias or relative).

### `check-elite-pages.mjs` — layout-only pages

```bash
node scripts/uiux/check-elite-pages.mjs          # check
node scripts/uiux/check-elite-pages.mjs --list   # show files in scope
```

Scans string literals in `className=`, `cn()`, `cva()`, `clsx()`, `twMerge()` (incl. template-literal interpolations) of migrated pages. Allowed: display (`flex`, `grid`, `hidden`, `block`, `sr-only`…), flex/grid (`grid-cols-*`, `col-span-*`, `order-*`, `gap-*`, `justify-*`, `items-*`, `self-*`, `place-*`), sizing (`w-* h-* size-* min-* max-*`), spacing (`m*-* p*-* space-*`), positioning (`relative`, `inset-*`, `z-*`), `overflow-*`, `aspect-*`, `scroll-m*`, `text-left|center|right`, all with responsive/state prefixes. Everything else fails (colors, `font-*`, text sizes, `rounded-*`, `shadow-*`, opacity, any `[...]` arbitrary value), as does an inline `style={{…}}` with visual properties. Output: `file:line: "class" — reason`.

### `check-elite-tokens.mjs` — raw color guard

```bash
node scripts/uiux/check-elite-tokens.mjs
```

Fails on `#hex`, `rgb()/rgba()/hsl()/hsla()` literals anywhere in `src/components/elite/**` and `src/pages/public/**` (code, CSS, comments, `bg-[#…]`). `rgb(var(--ee-*) / a)` token references are allowed. Only `src/styles/elite.tokens.css` may hold raw values; it is also checked to still define the 7 brand colors from the brief. SVG/static files in `public/` are not scanned.

### `check-token-contrast.mjs` — Elite pairs

Besides the canonical app pairs, parses the `--ee-*` RGB triplets and requires ≥4.5:1 for ink/cream, ink/white, ink-muted/cream, bordo/cream, bordo/white, cream/bordo, cream/bordo-deep, champagne/bordo, champagne/bordo-deep, bordo-deep/champagne(+hover). Terracotta/cream needs ≥3:1 and is printed as **large text only**; champagne/cream is printed as **never text on light**.

### `compare-homepage-mock.mjs` — pixel diff vs the mock

```bash
node scripts/uiux/compare-homepage-mock.mjs                         # default state, http://localhost
node scripts/uiux/compare-homepage-mock.mjs --url=http://localhost:4173
node scripts/uiux/compare-homepage-mock.mjs --state=dropdown-usluge  # or dropdown-guide
# options: --path=/  --masks=<json>  --max=3   env: SITE_URL, PW_CHANNEL=chrome
```

Needs a running site (docker stack, or `npm --prefix packages/frontend run build && npx --prefix packages/frontend vite preview`). Renders the mock JPEG in Chromium at 1536×1024 → `mock.png`; screenshots the site at 1536×1024, DPR 1, reduced motion, animations/transitions disabled, after `document.fonts.ready` → `actual.png`; runs pixelmatch (threshold 0.1) → `diff.png` (masked areas tinted blue) and `summary.json` (overall % and % outside masks). Output: `docs/redesign/reference/diff/[<state>/]` (self-git-ignored). Exit 0 if outside-mask mismatch ≤ `--max` (default 3%), 2 if above, 1 on error.

Masks: `scripts/uiux/homepage-mock-masks.json` (approximate rectangles for the hero photo and the banner illustration; per-state overrides because the mock shows both dropdowns open at once). Tighten them in P7.

**Navigation contract:** dropdown triggers MUST carry `data-nav-trigger="usluge"` and `data-nav-trigger="elite-guide"`. The script hovers the trigger and waits 400ms; the panel must open on hover and render inline.

Browser: uses the Playwright headless shell, falling back to Playwright Chromium, then system Chrome (`PW_CHANNEL` forces one).
