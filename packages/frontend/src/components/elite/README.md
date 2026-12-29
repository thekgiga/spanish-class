# Elite Education component library

The public site's UI kit. Plan: `docs/redesign/elite-education-redesign-plan.md` (§3, §13).

**Rules**
- Pages import only from `@/components/elite` (the barrel). Inside the library, use relative imports.
- Use `eeCn` (from `primitives/eeCn.ts`), not `@/lib/utils` `cn`. The default tailwind-merge config does not know the `ee-*` scales and drops classes (for example, `text-ee-body` and `text-ee-ink` would collide).
- Only `ee-*` tokens are allowed: no raw hex/rgb and no arbitrary `[…]` values. New tokens go in `src/styles/elite.tokens.css` plus the `ee*` consts at the top of `tailwind.config.js`.
- Strings come in as props or `children`. Components never hard-code user-facing text.
- Stories: `*.stories.tsx` next to each component, decorated with `withEliteTheme` (`primitives/_story/EliteStoryFrame.tsx`, which provides `.ee-theme`, the fonts and a MemoryRouter).

## Tone system

`<Section tone>` (and `<Card>`, `<ToneProvider>`) provides `ToneContext`. When a primitive's `tone` prop is omitted, it picks an on-dark or on-light default. `useTone()` returns `{ tone, isDark }`, and dark means `bordo` or `bordo-deep`. Outside any provider, the tone is `cream` (light).

| Component | On light (cream/white) | On dark (bordo/bordo-deep) |
|---|---|---|
| Heading | ink; `<em>` inherits color (gold is coerced to bordo) | cream; `<em>` champagne |
| DisplayTitle | ink + bordo italic line | cream + champagne italic line |
| Eyebrow | bordo (forced) | cream (or `champagne`) |
| Text | ink (`muted` = ink-muted) | cream 90% (`muted` = cream 75%) |
| Button `variant="outline"` | outline-dark | outline-light |
| ArrowLink | bordo | cream |
| Divider | line | gold |
| Numeral | bordo (forced) | champagne |
| Icon | bordo | champagne |
| CheckList | ink text, bordo marker | cream text, champagne marker |
| Logo | `logo-full.svg` | `logo-full-on-dark.svg` |
| PullQuote / ReadingTime | ink / ink-muted | cream / cream 75% |

Champagne never renders as text on a light surface.

## Layout (`layout/`)

| Component | Props | Use when |
|---|---|---|
| `Container` | `size?: 'default'\|'narrow'\|'wide'` (content 1360/960/1440), `as?` | Any content column. Side padding is 24/40/88. `box-content`, so 1536px = 88 + 1360 + 88. Don't place it directly in a flex row |
| `Section` | `tone?: 'cream'\|'white'\|'bordo'\|'bordo-deep'` (default cream), `spacing?: 'none'\|'sm'\|'md'\|'lg'` (default md; 32→48 / 64→96 / 80→128), `as?` (default `section`) | Every full-bleed band. Sets the background, text color, `data-tone`, `.ee-on-dark` and ToneContext |
| `Stack` | `gap?: 'none'\|'2xs'\|'xs'\|'sm'\|'md'\|'lg'\|'xl'\|'2xl'` (4/8/12/16/24/32/48px), `align?`, `as?` | Vertical rhythm |
| `Cluster` | `gap?`, `align?: 'start'\|'center'\|'end'\|'baseline'\|'stretch'`, `justify?: 'start'\|'center'\|'end'\|'between'`, `wrap?` (default true), `as?` | Button groups, meta rows, icon + label |
| `ToneProvider` | `tone` | Surfaces painted without a Section (hero overlay, header bar, dropdown panel, drawer) |
| `useTone()` | returns `{ tone, isDark }` | Custom components that need to follow the tone |

## Primitives (`primitives/`)

| Component | Props | Use when |
|---|---|---|
| `Button` | `variant?: 'gold'\|'outline-light'\|'outline-dark'\|'bordo'\|'outline'` (default gold; `outline` follows the tone), `shape?: 'rounded'\|'pill'` (10px / full), `size?: 'md'\|'lg'` (48px/17px text · 54px/20px text), `leadingIcon?: LucideIcon`, `trailingArrow?`, `fullWidth?`, `asChild?` + button attrs | Every CTA. Header: `gold pill md`. Hero: `gold rounded lg` + `outline-light rounded lg`. Banner: `outline pill`. Router link: `<Button asChild><Link to=…/></Button>` |
| `ArrowLink` | `to?: To` (router Link) or `href`, `tone?: 'bordo'\|'cream'`, `children` | "Saznajte više →" text links. The hit area is extended to 44px with `::after` |
| `Eyebrow` | `children`, `rules?` (70px hairlines on both sides), `align?: 'left'\|'center'`, `tone?: 'bordo'\|'cream'\|'champagne'`, `as?` (default `p`), `id?` | Section labels ("NAŠE USLUGE") |
| `Heading` | `level: 1–6`, `variant?: 'display-xl'\|'display-lg'\|'display-md'\|'title'\|'subtitle'` (default by level: 1 xl, 2 lg, 3 title, 4–6 subtitle), `accent?: 'gold'\|'bordo'\|'inherit'` (`<em>` color), `tone?: 'default'\|'bordo'\|'on-dark'`, `italic?`, `align?` + h attrs | Every heading. `<em>` children always render italic |
| `DisplayTitle` | `line1`, `line2` (italic accent), `level?: 1\|2` (default 1), `id?` | Two-line hero H1 |
| `SectionHeader` | `eyebrow?`, `title` (ReactNode), `lead?`, `align?: 'center'\|'left'` (default center), `level?: 2\|3`, `variant?` (default display-lg), `accent?`, `eyebrowRules?` (defaults on when centered), `titleId?` | Top of every section |
| `Text` | `variant?: 'lead'\|'body'\|'compact'\|'small'` (compact = 15/22 card body), `tone?: 'default'\|'muted'\|'on-dark'\|'on-dark-muted'`, `align?`, `as?` (default `p`) | Paragraphs. Set line length via `className="max-w-…"` |
| `Divider` | `orientation?`, `tone?: 'gold'\|'bordo'\|'line'\|'cream'`, `length?: 'full'\|'rule'\|'sm'\|'md'\|'lg'`, `semantic?` | 1px hairlines (logo, banner, rules). `aria-hidden` unless `semantic` |
| `Numeral` | `value`, `withDivider?`, `tone?: 'bordo'\|'champagne'` (champagne only on dark), `decorative?` | "01" on service cards and process steps |
| `Icon` | `icon: LucideIcon`, `size?: 18\|22\|28\|36` (default 28), `tone?: 'bordo'\|'champagne'\|'cream'\|'ink'\|'inherit'`, `label?` | Line icons at stroke 1.5. Sizes: 22 dropdown rows, 36 cards. Decorative unless `label` is set |
| `Card` | `surface?: 'white'\|'cream'`, `interactive?` (2px lift + deeper shadow), `padding?: 'none'\|'sm'\|'md'\|'lg'`, `as?` | Service, value, step and article cards. Resets the tone to light |
| `CheckList` | `items: ReactNode[]`, `marker?: 'check'\|'dot'`, `tone?: 'default'\|'on-dark'`, `size?: 'body'\|'small'` | Card 01 ticks, Usluge bullet lists |
| `Logo` | `variant?: 'full'`, `tone?: 'on-dark'\|'on-light'`, `height?` (default 56; width keeps the 1278×569 aspect), `linked?`, `to?` (default `/`), `alt?` (default "Elite Education"), `linkLabel?` | Header, footer, mobile nav |
| `ReadingTime` | `minutes`, `label` (fully translated), `withIcon?` | Article cards |
| `PullQuote` | `children`, `cite?`, `align?: 'center'\|'left'`, `size?: 'sm'\|'lg'` | O nama teaser, article highlights |
| `TransEm` | `i18nKey`, `ns?`, `values?`, `components?` | i18n strings with `<em>`, `<strong>` or `<br/>`. Example: `<Heading level={2}><TransEm i18nKey="home:ee.services.title" /></Heading>` |
| `Breadcrumbs` | `items: {label, to?}[]` (last = current page), `ariaLabel` | Article header trail; cream on dark, ink-muted on light, 44px link targets |
| `eeCn` | `(...ClassValue[]) => string` | Class merging inside the library |

## Navigation (`navigation/`)

Chrome for every public route (mounted once by `layout/PublicLayout.tsx`). Everything renders from `config/navigation.config.ts`; no labels or routes in the components.

| Component | Props | Notes |
|---|---|---|
| `SiteHeader` | `items?` (default `MAIN_NAV`), `compact?` (force 72px state), `openMenu?: 'services'\|'guide'` (controlled dropdown, stories), `className?` | Sticky `bordo-deep` bar, 88px → 72px + shadow after 80px scroll, champagne hairline (`.ee-header-bar`). ≥1536 horizontal lockup · 1024–1535 monogram · <1024 mobile bar (horizontal `sm` logo, icon-only CTA <768, `MobileNav`). Utilities "SR · EN · ES" / "Prijava" (or dashboard when signed in) stacked left of the gold pill CTA |
| `MainNav` | `items?`, `value?` / `onValueChange?` (controlled), `className?` | Radix NavigationMenu **without** the shared viewport: each panel is inline under its trigger. Hover (120ms), click, Enter/Space/ArrowDown open; Esc closes and refocuses the trigger. Active = champagne 2px underline (`isNavItemActive`: Usluge on `/services*`, Elite Guide on `/elite-guide*` + `/faq`). **Contract:** triggers carry `data-nav-trigger="usluge"` / `"elite-guide"` (`NAV_TRIGGER_IDS`, used by `compare-homepage-mock.mjs`) |
| `NavDropdownPanel` | `items: NavChild[]`, `inMenu?` (default true; false outside a NavigationMenu), `className?` | Cream card, `rounded-ee-md`, `shadow-ee-pop`, rows = bordo `Icon` 22 + ink label (`max-w-ee-dropdown-label`, 2-line wrap), hover `ee-bordo-tint`. 160ms fade + 4px rise (`.ee-dropdown`) |
| `MobileNav` | `items?`, `defaultOpen?`, `className?` | Hamburger + full-height bordo drawer rendered inline (no portal). Focus trap, Esc/close/backdrop, body scroll lock, closes on route change. Accordions for items with children, `LanguageSwitcher variant="list"`, account link, full-width gold CTA |
| `LanguageSwitcher` | `variant?: 'compact'\|'list'`, `onChange?`, `className?` | Uses the existing mechanism (`i18n.changeLanguage` + `useI18nStore.setLocale`; persisted in `localStorage.i18nextLng`). Current language has `aria-current`; buttons carry `lang` and `common:ee.lang.*.aria` labels |
| `SiteFooter` | `columns?` (default `FOOTER_NAV`), `socialLinks?: FooterSocialLink[]` (renders only when non-empty), `className?` | `bordo-deep` band + champagne hairline: horizontal logo, blurb, gold CTA · link columns · contact (`FOOTER_CONTACT`; `PLACEHOLDER_*` values render as text with `data-placeholder`) · legal line with year, legal items (`to: null` = plain text) · language list · back to top |
| `useAccountLink()` | → `{ to, labelKey } \| null` | `null` for guests (no login link is shown on the public site); `/dashboard` (or `/admin`) with `common:ee.nav.dashboard` when signed in |
| `isNavItemActive(item, pathname)`, `useScrolledPast(px)` | helpers | Shared by desktop + mobile nav |

`Logo` (primitives) gained `variant: 'full' | 'horizontal' | 'monogram'` and `size: 'sm' | 'md' | 'lg' | 'xl'` (monogram 40/50/62/88px), `hideTagline?`, `wordmark?`, `tagline?` (default `common:ee.wordmark` / `common:ee.tagline`). Monogram files: `public/imgs/elite/logo/logo-monogram{,-on-dark}.svg` (viewBox crop of the approved artwork; paths untouched).

Anchors: every `[id]` inside `.ee-theme` has `scroll-margin-top` = header height + 16px, and `PublicLayout` scrolls to `location.hash` after route changes (waits up to 1.5s for the target to mount).

## Sections (`sections/`)

Data-driven page sections. Headings/copy come in as props (ReactNode); collections render from `config/` (keys translated inside). Every section accepts `tone`, `spacing`, `id`, `className`, and labels itself with its h2 (`aria-labelledby`). Stories: `Elite/Sections/*`. Live catalog: `/design-preview` (dev only).

| Component | Props | Use when |
|---|---|---|
| `HeroSplit` | `titleLine1`+`titleLine2` (DisplayTitle) or `title`, `eyebrow?`, `lead?`, `primaryCta?`/`secondaryCta?` (`{label,to,icon?,trailingArrow?}`), `image` (`{src,srcSet?,sizes?,alt,width,height}`), `decoration?`, `size?: 'home'\|'compact'` (406/320px) | Page h1 hero. Photo full-bleed (object-right) under `.ee-hero-overlay`; mobile: photo on top, copy on bordo |
| `ServiceCardGrid` | `title`, `eyebrow?`, `lead?`, `services?` (default `HOME_SERVICES`), `withChecklist?` (default true), `spacing?: 'mock'\|…` | "Naše usluge" grid (1/2/3 cols) |
| `ServiceCard` | `numeral`, `icon`, `title`, `tagline`, `body`, `checklist?`, `link {label,to,ariaLabel?}`, `surface?` (default cream), `level?` | One service card (also usable standalone) |
| `IntroStatement` | `title`, `body`, `eyebrow?`, `cta? {label,to}` (default tone white) | Centered statement + outline pill |
| `FeatureBanner` | `title`, `eyebrow?`, `body?`, `cta?`, `illustration?` (default `SkylineIllustration`; `null` = none), `tone?: 'bordo'\|'cream'`, `spacing?: 'mock'\|…`, `level?` | Bordo band CTA ("Španija iz prve ruke"); cream for article footers |
| `ValueGrid` / `ValueCard` | `title`, `eyebrow?`, `items?` (default `VALUES`), `withNumerals?` | "Zašto Elite Education?" 4-up |
| `ProcessSteps` | `title`, `eyebrow?`, `steps?` (default `PROCESS_STEPS`), `cta?`, `withIcons?`, `id?` (use `COLLABORATION_ANCHOR` on /about) | Numbered `<ol>` on a champagne hairline (vertical < lg) |
| `FaqAccordion` | `title`, `eyebrow?`, `items?` (default `FAQ_ITEMS`), `withArticleLinks?`, `defaultOpen?` | Radix single-open accordion (inline), h3 triggers, plus/minus |
| `AboutTeaser` / `PortraitPlaceholder` | `eyebrow` (rendered as h2), `quote`, `cite?`, `link?`, `portrait?` | O nama teaser; centered when no portrait |
| `SkylineIllustration` | `className?` | Placeholder line art (currentColor) |
| `ServiceDetail` / `ServiceMediaPlaceholder` | `id` (= `SERVICES[].anchor`), `numeral`, `icon`, `title`, `tagline`, `intro: ReactNode[]`, `bullets: ReactNode[]`, `closing?`, `cta? {label,to,icon?}`, `media?` (default `ServiceMediaPlaceholder`; `null` = none), `reverse?`, `tone?` (default cream), `level?` | Usluge page ×4: alternating 2-col block (copy 7 / media 5), bordo CTA, italic bordo closing line |
| `AnchorNav` | `items: {id,label,href,icon?,numeral?}[]`, `ariaLabel`, `tone?` (default white), `spacing?` (default sm) | "On this page" jump row of hash links (Usluge → #studije…) |
| `FounderStory` | `eyebrow` (h2 unless `title`), `title?`, `paragraphs: ReactNode[]` (first = lead), `portrait?`, `reverse?` | O nama "O osnivačici": sticky portrait │ story |
| `LeadStatement` | `paragraphs: ReactNode[]`, `tone?` (default white) | Centered lead paragraph(s) continuing a hero (no heading, `<div>` band) |
| `PLACEHOLDER_ASSETS` | `hero` | All placeholder imagery — replace with client assets (plan §12) |
| `PathwayCards` | `title`, `eyebrow?`, `lead?`, `items: {id, icon, title, description, to}[]` (render from `GUIDE_PATHWAYS`), `tone?` (default cream), `spacing?` | Persona entry cards ("Odakle biste želeli da počnete?"); each card is one stretched link |
| `ArticleCard` | `title`, `excerpt?`, `to`, `tag?`, `tagIcon?`, `readingTime? {minutes,label}`, `linkLabel`, `variant?: 'default'\|'featured'\|'compact'`, `level?`, `surface?` | Elite Guide teaser. Title link stretched over the card; featured = wide 2-column card with gold vertical rule |
| `ArticleGrid` | `articles: ArticleGridItem[]` (`ArticleCardProps` + `id`), `title?`, `description?`, `icon?`, `level?: 2\|3`, `columns?: 2\|3`, `compact?`, `id?` | Titled group of cards (1/2/3 cols, featured spans the row). Not a band: place inside a `Section` |
| `ArticleLayout` / `ArticleAsideCta` | `breadcrumbs`, `breadcrumbLabel`, `eyebrow?`, `title`, `lead?`, `readingTime?`, `notice?`, `children` (body), `aside?`, `related? {title, articles}`, `cta?` (FeatureBanner props, cream) · aside: `eyebrow?`, `icon?`, `title`, `body?`, `link?`, `cta?` | Elite Guide article template: bordo header band → narrow cream reading column (68ch, `max-w-ee-prose`) + sticky aside (`w-ee-aside`, `top-ee-sticky`) → related (white) → cream banner |
| `MarkdownProse` / `ProseSkeleton` / `parseMarkdown` | `source`, `summaryHeadings?` (default Ukratko/In short/En resumen), `lang?` · skeleton: `label`, `lines?` | Dependency-free Markdown subset: `##`/`###` (numbered `### 1.` → bordo numeral), paragraphs, `-` and `1.` lists (tight or blank-line separated → one `<ol>` with numbered badges), `>` quotes, bold-only paragraph → highlight line, summary h2 → white callout, content after `---` → bordo-tint closing note, `**bold**`, `*italic*`, safe links |
| `useGuideArticleCards(articles, {featured?, withTag?})` | → `ArticleGridItem[]` | Maps `GUIDE_ARTICLES` to cards (translated, theme tag, reading time = `readingMinutes ?? lazy estimate`). Config: `config/guide.config.ts` (`GUIDE_THEMES`, `GUIDE_PATHWAYS`, `GUIDE_QA_THEMES`, `GUIDE_STORIES_ANCHOR`, `GUIDE_CTA_SERVICE`, `GUIDE_KEYS`); body loading: `src/content/elite-guide/loader.ts` |
