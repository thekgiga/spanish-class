# Elite Education — Public Site Redesign Plan

> Status: **APPROVED FOR EXECUTION (2026-12-29)**. Decisions are in §0.1. Assets in §12 are still outstanding; placeholders are used until they arrive.
> Reference mockup: [reference/homepage-mock.jpg](reference/homepage-mock.jpg) (1536×1024, desktop, homepage, top ~1.3 viewports)
> Copy source: `Elite_Education_Final_Srpska_Verzija.pdf` (21 pages, Serbian, final copy)
> Supersedes: the Vibrant España 2026 marketing redesign (`vibrant-espana-2026-plan.md`) for **public pages only**

---

## 0. Goals and non-goals

**Goals**
1. The homepage matches the mockup pixel for pixel at 1536px wide: layout, colors, typography, spacing, radii, shadows and iconography.
2. Every visual element in the mockup becomes a **reusable component**, so the inner pages (Usluge, O nama, Elite Guide, FAQ, Kontakt) are built from the same parts.
3. All copy comes from the final Serbian PDF. en/es translations are added at the same time, as the CLAUDE.md i18n rule requires.
4. The site looks like a real premium education consultancy: warm, editorial and calm. It should not look like a template.

**Non-goals**
- The authenticated app (student/professor/admin dashboards, booking flow internals) stays pixel-identical. That means no edits to `--ui-*` tokens, `ui-system.tokens.css` or `ui-system.tailwind.extend.cjs`.
- Existing photos and imagery are not reused. Everything in `public/imgs/brand/` is considered retired for the public site (§12).
- No backend changes, except possibly the consultation form endpoint if its fields change (§11, Q9).

### 0.1 Decisions log (2026-12-29)

| # | Topic | Decision |
|---|---|---|
| Q1 | Sections/breakpoints not in the mock | **Extrapolate** from the mock's system. A review page (`/design-preview`, dev only) gets sign-off before the inner pages are built |
| Q2 | Language switcher + login | **Header, left of the gold CTA**: small "SR · EN · ES" + "Prijava" text links; also in the mobile menu |
| Q4 | Fonts | **Source Serif 4 Variable + Source Sans 3 Variable** (self-hosted, latin-ext) |
| Q6 | Card 01 checkmarks | **Follow the PDF**: 3 checkmarks on card 01. Cards 02/03 get matching 3-item short lists so the heights balance (02: Nivoi A1–C1 · Individualni i grupni časovi · Priprema za DELE i SIELE; 03: Izbor programa i destinacije · Odabir smeštaja · Prijava i dokumentacija — short forms of the Usluge bullets, to be confirmed in the review) |
| Q7a | 4th service | **Added to the Usluge dropdown** as a 4th item (working label "Konsultacije za Španiju", icon: compass) and as a 4th section on the Usluge page. The homepage keeps 3 cards, as in the mock |
| Q7b | "Zakažite konsultaciju" target | **Existing multi-step consultation form, restyled**, on `/contact` |
| Q10 | Service URLs | **One `/services` page with anchors** `#studije`, `#spanski`, `#kampovi`, `#konsultacije` |
| Q11 | en/es copy | **I draft both**; client reviews before launch |

**Defaults taken without asking (can be changed at review):**
- "Mogućnosti počinju dobrim izborom." is kept, placed **after** the services section and before the banner, so the hero → services sequence stays identical to the mock.
- Elite Guide dropdown: **Blog** → `/elite-guide`; **Španija iz prve ruke** → `/elite-guide#price-i-iskustva` (stories/experiences); **Često postavljana pitanja** → `/faq`.
- Homepage banner "Saznajte više" → `/services#konsultacije` (the banner copy is a personal-experience conversation, which matches the 4th service).
- "Kako izgleda saradnja" → `/about#saradnja` (the 4-step process on O nama).
- Icons: lucide-react line icons, stroke 1.5.
- The tagline under the logo is translated per language.

---

## 1. Design analysis of the mockup

### 1.1 Global look
- **Mood**: Madrid at golden hour. Deep bordo framing, champagne-gold accents, cream reading surfaces, and serif display type with italic gold emphasis. It feels "old-world premium", in the style of luxury hospitality or university prospectus design.
- **Contrast model**: dark bordo bands (header, hero left, banner) alternate with cream sections (services). Text never sits directly on the photo. The bordo gradient carries all of the hero copy.
- **Ornament**: thin gold hairlines (under the header, flanking the eyebrows), thin vertical dividers (logo, card numerals, banner), and line-art icons and illustrations in a single stroke weight.

### 1.2 Element inventory (top → bottom)

| # | Element | Observed details (at 1536px mock width) |
|---|---|---|
| A | **Header bar** | Solid dark bordo (~#650D1C → #891526 subtle gradient), height ~88px, 1px champagne hairline at the bottom. Content container ~88→1470px. |
| A1 | Logo lockup | "EE" serif monogram in champagne gold (the two E's interlock and are offset vertically), 1px vertical gold divider, wordmark "ELITE EDUCATION" (serif caps, letter-spaced, cream, ~28px) over the tagline "JEZIK, OBRAZOVANJE, MOGUĆNOSTI" (sans caps, tracking ~0.18em, ~13px, cream at 85%). |
| A2 | Primary nav | Items: Početna · O nama · Usluge ▾ · Elite Guide ▾ · Kontakt. Light serif or sans at ~20px, cream. **Active** = gold underline about 2px, the width of the label, ~8px below the baseline. The chevron is thin, 1.5px stroke. |
| A3 | Header CTA | Pill (full radius), champagne-gold fill, dark bordo text "Zakažite konsultaciju", leading calendar icon, ~50px tall, soft shadow. |
| A4 | Dropdown panel ×2 | Cream (#F8F5F0) card, ~10px radius, soft drop shadow, no visible border. It is anchored under its trigger. Items are an icon (bordo line icon, ~22px) plus a label (dark text, ~17px), with 2-line wrapping allowed. **Usluge**: Studije u Španiji (graduation cap), Španski jezik (open book), Jezički kampovi i obrazovni programi (plane). **Elite Guide**: Blog (document), Španija iz prve ruke (map pin), Često postavljana pitanja (question circle). *The mock shows both open at once. That is a mock artifact: in the build only one is open at a time.* |
| B | **Hero** | Height ~405px under the header (desktop). Photo of the Metropolis building, Madrid, at sunset, on the right 55–60%. A **left-to-right overlay**: solid bordo (#891526/#650D1C) → terracotta-pink warm haze (#D65B45 at low alpha) → transparent at about 55%. A blurred foreground **leaf cutout** sits top-left (decorative, aria-hidden). |
| B1 | Hero H1 | Line 1 "Znanje otvara vrata." is a serif roman, cream/white, ~58px, tight leading. Line 2 "Mi Vam pokazujemo put." is a serif *italic*, champagne gold, same size. |
| B2 | Hero lead | Sans, ~20px, cream at 90%, max-width ~590px, 3 lines. |
| B3 | Hero CTAs | **Primary**: gold fill, bordo text, calendar icon leading, arrow trailing, radius ~10px (not a pill), ~54px tall. **Secondary**: transparent, 1.5px cream border, cream text, same radius and height. |
| C | **Services section** | Cream background (#F8F5F0). |
| C1 | Eyebrow | "NAŠE USLUGE", sans caps, bordo, tracking ~0.2em, ~17px semibold, flanked by ~70px 1px hairlines (bordo at 40%). |
| C2 | Section title | Serif ~36px, dark text, with *italic* emphasis on part of the phrase ("prvog koraka"). Centered. |
| C3 | Service card ×3 | White-to-cream surface (#FFFFFF or a 2% warm tint), 1px border (#E8E1D6-ish), radius ~14px, soft long shadow, ~437×255px, gutters ~32px. Layout: **big serif numeral** "01" (bordo, ~52px) + 1px vertical divider + column [line icon (bordo, ~36px) → title (serif semibold ~26px) → tagline (serif ~20px) → body (sans ~16px, muted) → link "Saznajte više →" (sans semibold, bordo)]. |
| D | **Banner "Španija iz prve ruke"** | Full-bleed bordo band. Left: gold **line-art Spanish skyline** illustration with a 1px vertical divider. Right: eyebrow (sans caps, cream, tracked), headline (serif *italic*, cream, ~32px), body (sans, cream at 85%), and an **outline pill** button on the far right ("Saznajte više →", cream border/text). |
| E+ | *Below the fold — not in the mock* | See §11 Q1. Designs are needed for: Mogućnosti intro, Zašto Elite Education, Vaš cilj. Naš plan, FAQ, O nama teaser, Footer, plus all mobile layouts. |

### 1.3 Color system (from the brief)

| Token | Hex | Role |
|---|---|---|
| `--ee-bordo` | `#891526` | Primary brand: hero gradient, section bands, headings and links on cream, numerals, icons |
| `--ee-bordo-deep` | `#650D1C` | Header bar, gradient dark stop, text on gold buttons, hover state of bordo |
| `--ee-terracotta` | `#D65B45` | Warm haze in the hero gradient, hover/active accents, small decorative highlights |
| `--ee-champagne` | `#D5B16D` | Primary CTA fill, italic display accent on dark, hairlines, active nav underline, logo |
| `--ee-cream` | `#F8F5F0` | Page canvas, dropdown panels, text on dark |
| `--ee-white` | `#FFFFFF` | Card surfaces |
| `--ee-ink` | `#292629` | Body and heading text on light |

**Derived tokens** (computed in the token file, nothing hard-coded in components): `--ee-ink-muted` (ink at 72%), `--ee-line` (warm border, e.g. `#E6DED2`), `--ee-champagne-hover` (~6% darker), `--ee-cream-on-dark-muted` (cream at 85%), and shadows `--ee-shadow-card` and `--ee-shadow-pop`.

**Contrast check (WCAG 2.2, computed):**

| Pair | Ratio | Verdict |
|---|---|---|
| Ink #292629 on cream #F8F5F0 | ≈ 13.9 : 1 | AAA |
| Bordo #891526 on cream | ≈ 8.7 : 1 | AAA (links, headings, numerals OK) |
| Cream/white on bordo #891526 | ≈ 9.5 : 1 | AAA |
| Champagne #D5B16D on bordo #891526 | ≈ 4.7 : 1 | AA. OK for the italic H1 and the eyebrow |
| Bordo-deep #650D1C on champagne (button text) | ≈ 6.4 : 1 | AA |
| **Terracotta #D65B45 on cream** | ≈ 3.5 : 1 | **Large text only (≥24px, or ≥18.7px bold). Never body text or small links** |
| Champagne on cream | ≈ 2 : 1 | **Never as text on light.** Decoration only |

### 1.4 Typography
The mock pairs a **transitional or old-style serif** (moderate contrast, bracketed serifs, a true italic for the gold line) with a **humanist sans** for body and UI. It needs full Serbian Latin diacritic coverage (č ć đ š ž), so every font must include the `latin-ext` subset.

Recommended pairing (self-hosted via `@fontsource`, variable, latin-ext), **pending §11 Q4**:
- **Display / headings**: *Source Serif 4 Variable* (opsz axis gives a crisp display cut at 58px and a text cut at 20px, with a real italic). Alternatives: *Libre Caslon Text*, *Cormorant Garamond* (more fashion-like, lighter), or *EB Garamond*.
- **Body / UI**: *Source Sans 3 Variable*. It pairs with the serif and has good small sizes. Alternative: *Nunito Sans*.

Type scale (desktop; mobile values in parentheses):

| Style | Font | Size / line-height | Weight | Use |
|---|---|---|---|---|
| `display-xl` | Serif | 58/64 (38/44) | 500, italic variant 500i | Hero H1 |
| `display-lg` | Serif | 36/44 (28/34) | 400 + italic 400i | Section titles |
| `display-md` | Serif | 32/40 (26/32) | 400i | Banner headline |
| `title` | Serif | 26/32 (22/28) | 600 | Card titles |
| `subtitle` | Serif | 20/28 (18/26) | 400 | Card taglines |
| `lead` | Sans | 20/30 (18/28) | 400 | Hero/section intro |
| `body` | Sans | 16/26 | 400 | Running text |
| `eyebrow` | Sans | 15–17 caps, tracking 0.2em | 600 | Section labels |
| `nav` | Sans (or serif, Q4) | 19/24 | 400 | Header nav |
| `button` | Sans | 17/20 | 600 | CTAs |
| `numeral` | Serif | 52/1 (40/1) | 500 | Card numbers |

### 1.5 Spacing, radii, elevation, motion
- **Grid**: container max 1360px content, side padding 24 (mobile) / 40 (tablet) / 88 (≥1440). 12-column grid with 32px gutter.
- **Section rhythm**: 96px vertical (desktop), 64px (mobile). The services section in the mock sits at about 32px top padding from the hero edge to the eyebrow. These values get finalized against the mock overlay in Phase 7.
- **Radii**: `--ee-radius-sm` 8px (inputs), `--ee-radius-md` 10px (hero buttons, dropdowns), `--ee-radius-lg` 14px (cards), `--ee-radius-pill` 999px (header CTA, outline pill).
- **Shadows**: `card` = `0 1px 2px rgba(41,38,41,.04), 0 12px 32px -12px rgba(101,13,28,.12)`; `pop` (dropdown) = `0 18px 40px -12px rgba(41,38,41,.25)`.
- **Motion**: quiet and premium. Dropdowns fade + 4px rise in 160ms. Cards lift 2px with a shadow deepen in 200ms. Hero copy gets one fade-up on load. Everything has a `prefers-reduced-motion` static fallback, and nothing loops.

---

## 2. Architecture decisions

| Decision | Choice | Rationale |
|---|---|---|
| Theme scope | New root class **`.ee-theme`** on `PublicLayout` (replaces `.mkt-theme`) | Same isolation guarantee as today; the authenticated app can't be affected |
| Token file | `src/styles/elite.tokens.css` (raw hex **only** here) + Tailwind namespace **`ee-*`** (`bg-ee-bordo`, `text-ee-ink`, `font-ee-serif`…) | Mirrors the existing pattern and keeps the guardrail "raw values only in the token file" |
| Component home | `src/components/elite/` split into `primitives/`, `navigation/`, `sections/`, `layout/` | Clean separation from the retired `components/marketing/` |
| Variants | `class-variance-authority` (already a dependency) | Typed, reusable variants for Button/Card/Section |
| Dropdown nav | `@radix-ui/react-navigation-menu` (**new dependency**) | Correct ARIA menu semantics, hover + keyboard, renders **inline** (no portal, so `.ee-theme` scope holds) |
| Accordion (FAQ) | Existing `@radix-ui/react-accordion` | Already installed, inline |
| Icons | `lucide-react` (already installed), stroke 1.5 | Matches the mock's line-icon style; Q5 asks whether bespoke icons exist |
| Fonts | `@fontsource-variable/source-serif-4` + `@fontsource-variable/source-sans-3`, imported only in `PublicLayout` | Self-hosted (GDPR/perf), code-split away from the app. Remove the Bricolage import and the Google Fonts `<link>` if the app no longer needs Playfair/Montserrat (to verify) |
| Images | `<picture>` with AVIF + WebP, `srcset` 768/1280/1920/2880, explicit width/height, hero `fetchpriority="high"` | LCP target < 2.0s |
| Content | Short UI copy goes in i18n JSON. Long-form (articles, O nama bio) uses the existing markdown pipeline in `src/content/elite-guide/` | Already built; only presentation changes |
| Rich text in i18n | `<Trans>` with `<em>` components for italic emphasis (e.g. `"title": "Od <em>prvog koraka</em> do novih mogućnosti — …"`) | Translators control which words get italicized per language |
| CLAUDE.md | Replace the "Vibrant España 2026 — Marketing Redesign Rules" section with "Elite Education — Public Site Rules" (palette, contrast rules, scope, perf, i18n) | Otherwise future agents would follow the outdated palette rules |

---

## 3. Component library (reusable)

All components get a **Storybook story** (Storybook is already used: `*.stories.tsx`) under the title `Elite/…`, and every story renders inside `.ee-theme`.

### 3.1 Foundations — `components/elite/layout/`
| Component | Props | Notes |
|---|---|---|
| `Container` | `size?: 'default' \| 'narrow' \| 'wide'` | 1360 / 960 / 1440 max widths, responsive padding |
| `Section` | `tone: 'cream' \| 'white' \| 'bordo' \| 'bordo-deep'`, `spacing?: 'sm'\|'md'\|'lg'`, `as?` | Sets background + text color context (a `data-tone` attribute lets children such as Button/Eyebrow auto-pick light or dark variants) |
| `Stack` / `Cluster` | gap tokens | Thin flex helpers |

### 3.2 Primitives — `components/elite/primitives/`
| Component | Variants / props | Used in |
|---|---|---|
| `Button` | `variant: 'gold' \| 'outline-light' \| 'outline-dark' \| 'bordo'`; `shape: 'rounded' \| 'pill'`; `size: 'md' \| 'lg'`; `leadingIcon?`, `trailingArrow?: boolean`; `asChild` (wraps `<Link>`) | Header CTA (gold/pill), hero CTAs (gold/rounded, outline-light/rounded), banner (outline-light/pill) |
| `ArrowLink` | `tone: 'bordo' \| 'cream'` | "Saznajte više →" in cards; arrow nudges 3px on hover |
| `Eyebrow` | `rules?: boolean` (side hairlines), `align`, auto tone | "NAŠE USLUGE", "ŠPANIJA IZ PRVE RUKE" |
| `Heading` | `level`, `variant: 'display-xl' \| 'display-lg' \| 'display-md' \| 'title' \| 'subtitle'`, `accent?: 'gold' \| 'bordo'` (color of `<em>`) | Every heading |
| `DisplayTitle` | `line1`, `line2Italic` | Hero two-line H1 |
| `SectionHeader` | `eyebrow`, `title` (rich), `lead?`, `align` | Top of every section |
| `Text` | `variant: 'lead' \| 'body' \| 'small'`, `tone: 'default' \| 'muted' \| 'on-dark'` | Paragraphs |
| `Divider` | `orientation`, `tone: 'gold' \| 'bordo' \| 'line'`, `length?` | Logo, numerals, banner, eyebrow rules |
| `Numeral` | `value: '01'…`, `withDivider` | Service cards, process steps |
| `Icon` | thin wrapper over lucide with `size` presets (22/28/36) and stroke 1.5, `tone` | Dropdown, cards |
| `Card` | `surface: 'white' \| 'cream'`, `interactive?` (hover lift), `padding` | Service, value, step, article cards |
| `CheckList` | `items: string[]`, `marker: 'check' \| 'dot'`, `tone` | Studije card (3 ticks), Usluge detail lists |
| `Logo` | `variant: 'full' \| 'monogram'`, `tone: 'on-dark' \| 'on-light'` | Header, footer, mobile nav |
| `ReadingTime` | `minutes` | Article cards ("2 min čitanja") |
| `PullQuote` | `children`, `cite?` | O nama teaser, article highlights ("Ukratko") |

### 3.3 Navigation — `components/elite/navigation/`
| Component | Notes |
|---|---|
| `SiteHeader` | Sticky; bordo-deep bar + bottom gold hairline. Sits on top of the hero (solid, not transparent, per the mock). After scrolling past ~80px it compacts to 72px and adds a shadow |
| `MainNav` | Radix NavigationMenu. Takes a config array `{ labelKey, to? , children?: {labelKey, to, icon}[] }` from `navigation.config.ts`, so one source feeds desktop, mobile and footer |
| `NavItem` | Active state via `NavLink`: gold underline, animated width |
| `NavDropdown` | Cream panel, icon + label rows, hover bg `bordo/6%`, focus ring, opens on hover (desktop, 120ms intent delay) and on click/Enter/ArrowDown (keyboard and touch) |
| `MobileNav` | <1024px: hamburger → full-height bordo drawer (inline, **no portal**), accordions for Usluge/Elite Guide, gold CTA at the bottom, language switcher, login link |
| `LanguageSwitcher` | SR / EN / ES. Placement: Q2 |
| `SiteFooter` | Design needed (Q1). Default proposal: bordo-deep, logo, 3 link columns (Usluge, Elite Guide, Kontakt), contact details, socials, legal line |

### 3.4 Sections — `components/elite/sections/`
Each section is **data-driven** (props or i18n keys), so it can be reused on inner pages.

| Section | Composition | Homepage instance | Reused on |
|---|---|---|---|
| `HeroSplit` | `Section(bordo)` + photo `<picture>` + gradient overlay layer + optional decorative foreground + `DisplayTitle` + `Text(lead)` + 2 `Button`s | Homepage hero | Usluge, O nama, Elite Guide hubs (with `size="compact"` and a different photo) |
| `IntroStatement` | Centered `SectionHeader` + `Text` + `Button(outline-dark)` | "Mogućnosti počinju dobrim izborom." → O nama | — |
| `ServiceCardGrid` + `ServiceCard` | `SectionHeader` + 3-up grid of `Card` [`Numeral` · `Icon` · `Heading(title)` · `Heading(subtitle)` · `Text` · `CheckList?` · `ArrowLink`] | Naše usluge | Usluge overview |
| `FeatureBanner` | `Section(bordo)` + illustration slot + `Divider` + `Eyebrow` + `Heading(display-md, italic)` + `Text` + `Button(outline-light, pill)` | Španija iz prve ruke | Elite Guide hub, article footers (CTA) |
| `ValueGrid` + `ValueCard` | 4-up (2×2 on tablet). Icon or numeral + title + text | Zašto Elite Education — "Naš pristup čini razliku." | O nama |
| `ProcessSteps` | 4 steps on a horizontal connector line (gold hairline) with numerals, title, text + section CTA | "Vaš cilj. Naš plan." → button "Kako izgleda saradnja" | Usluge |
| `FaqAccordion` | `SectionHeader` (title only) + Radix Accordion with plus/minus icon | 5 questions | FAQ page (full list), Elite Guide |
| `AboutTeaser` | `PullQuote` + link to O nama (optional founder portrait) | "Ne želimo da budemo samo mesto…" | — |
| `ServiceDetail` | Alternating 2-column block: heading, tagline, intro, `CheckList`, italic closing line, CTA, image | — | Usluge page ×4 |
| `PathwayCards` | "Odakle biste želeli da počnete?" persona cards | — | Elite Guide hub |
| `ArticleCard` / `ArticleGrid` | Title, excerpt, `ReadingTime`, rubric tag, arrow | — | Elite Guide hub, related articles |
| `ArticleLayout` | Typeset markdown (prose styles: h2/h3, ordered/bulleted lists, bold callouts, "Ukratko" box), sticky CTA | — | 12 Elite Guide articles |
| `ContactSection` | Reskin of the existing `MultiStepConsultationForm` (logic untouched) | — | Kontakt, "Zakažite konsultaciju" target |

---

## 4. Page-by-page content map (from PDF)

### 4.1 Homepage (`/`)
| Order | Section component | Copy (sr, from PDF) | Edit notes from PDF |
|---|---|---|---|
| 1 | `HeroSplit` | **Znanje otvara vrata.** / *Mi Vam pokazujemo put.* · lead "Elite Education povezuje obrazovanje…" · CTAs **Zakažite konsultaciju** \| **Istražite naše usluge** | — |
| 2 | `IntroStatement` | **Mogućnosti počinju dobrim izborom.** + "Verujemo da obrazovanje otvara mogućnosti…" · button **O nama** | *Not in the mock* → Q1/Q3 |
| 3 | `ServiceCardGrid` | Eyebrow **NAŠE USLUGE** · title "Od prvog koraka do novih mogućnosti — uz znanje, smernice i podršku." · cards 01 Studije u Španiji / 02 Španski jezik / 03 Jezički kampovi i obrazovni programi | Card 01 "keeps the three checkmarks" (izbor fakulteta, priprema dokumentacije, prijava na fakultet) but **the mock shows none** → Q6. Card 02 "dobro, ostaje": the mock text is used ("Španski koji učite sa ciljem." / "Programi prilagođeni Vašem nivou, potrebama i planovima.") |
| 4 | `FeatureBanner` | Eyebrow **ŠPANIJA IZ PRVE RUKE** · *Planirate Španiju? Pitajte sve što Vas zanima.* · "Razgovor o životu u Španiji iz ličnog iskustva — …" · **Saznajte više** | Link target → Q7 |
| 5 | `ValueGrid` | Eyebrow "Zašto Elite Education?" · title **Naš pristup čini razliku.** · Individualni pristup / Znanje i iskustvo / Jasno i transparentno / Podrška koja traje | **Delete** the old "Četiri stvari koje nas izdvajaju." line |
| 6 | `ProcessSteps` | Title **Vaš cilj. Naš plan.** · Razgovaramo / Usmeravamo / Pripremamo / Podržavamo · button **Kako izgleda saradnja** | **Delete** the "Kako radimo" label and the "Miran, vođen put…" intro. The button replaces "Pogledajte kako radimo"; its target → Q7 |
| 7 | `FaqAccordion` | Title **Često postavljana pitanja** (no subtitle) · 5 Q&A (UNEDasiss, DELE/SIELE, troškovi, nivo, grad) | **No** subtitle and no "see all" text. Each answer can deep-link to its Elite Guide article (Q8) |
| 8 | `AboutTeaser` | "Ne želimo da budemo samo mesto na koje dolazite po informacije. Želimo da budemo Vaša podrška kroz ceo proces — …" | Labelled "O nama" in the PDF |
| 9 | `SiteFooter` | — | Design needed |

### 4.2 O nama (`/about`)
`HeroSplit(compact)` "Iz ličnog iskustva, za nove mogućnosti." + 2 intro paragraphs → section **O OSNIVAČICI** (3 paragraphs, founder portrait) → `ValueGrid` (reused) → `FeatureBanner` CTA.

### 4.3 Usluge (`/services`, opened from the header)
Hero "Pronađite svoj put do novih prilika." → 4× `ServiceDetail`:
1. **Studije u Španiji** — Od prve ideje do upisa. · 5 bullets (Izbor univerziteta…, Analiza uslova upisa, Informacije o troškovima i rokovima, PCE i UNEDasiss procedura, Priprema dokumentacije i prijava) · *Ne postoji jedan put za sve…*
2. **Španski jezik** — Španski koji učite sa ciljem. · 4 bullets (Nivoi A1–C1, Individualni i grupni časovi, Konverzacijska nastava, Priprema za DELE i SIELE) · *Znanje jezika otvara vrata…* · button **Zakažite procenu nivoa**
3. **Jezički kampovi i obrazovni programi** — Učenje jezika. Nova iskustva. Širi pogledi. · 4 bullets · *Roditeljima sigurnost u izbor…* · button **Pogledajte programe**
4. **Usluga 4 — "Španija je u Vašim planovima? Hajde da istražimo mogućnosti."** · 5 bullets · *Španija je bliža kada znate odakle da počnete.* → title/name and nav placement: Q7

Each service gets an anchor (`/services#studije`, `#spanski`, `#kampovi`, `#konsultacije`) so the dropdown items deep-link. **Alternative: separate routes per service. See Q10.**

### 4.4 Elite Guide (`/elite-guide` + `/elite-guide/:slug`)
Hub hero **Španija, iz prve ruke.** + "Inspiracija, pouzdane informacije…" → **Sve počinje idejom.** block + button **Zašto Elite Education?** (→ article `zasto-elite-education`) → `PathwayCards` "Odakle biste želeli da počnete…" (keep the structure; **change** the parent card to "Roditelj sam i istražujem jezičke kampove — Sve o programima, uzrastu, smeštaju i organizaciji.") → Q&A article grid → "Priče i iskustva — Stvarna iskustva iz Španije — i šta treba znati pre prvog JEZIČKOG kampa."

**Articles** (12 already exist as `src/content/elite-guide/sr/*.md`). Phase 5 includes a **content diff of each against the PDF** and replaces any that differ: upis-fakulteta, unedasiss, pce-priprema, dele-ili-siele, nivo-spanskog, troskovi-studija, koji-grad, smestaj, prvi-jezicki-kamp, pet-stvari-spanija, prvi-boravak-madrid, zasto-elite-education. Each article has a teaser (title + 1–2 sentence excerpt + reading time) and a body.

### 4.5 FAQ (`/faq`) and Kontakt (`/contact`)
FAQ: `FaqAccordion` with the 5 homepage questions (plus any others the client wants). Kontakt: no copy in the PDF → Q9.

---

## 5. Imagery and illustration plan
| Slot | Spec | Source |
|---|---|---|
| Hero photo (home) | Landscape ≥ 2880×1100, subject (building) in the right 45%, warm sunset sky, empty left area for the gradient. Mobile crop ≥ 1200×1400 with the subject centered upper | **Client to supply** (licensed photo, or the original generated asset at full resolution). The mock is 1536px; upscaling it would look soft |
| Leaf foreground | Transparent WebP/AVIF, blurred, ~500px | Supply, or skip |
| Skyline line art | **SVG**, single stroke, colored via `currentColor` (champagne) | Supply, or commission/draw. Must be SVG to stay crisp |
| Logo | **SVG** monogram + wordmark (on-dark and on-light versions), favicon, OG image | Supply |
| Founder portrait | ≥ 1200px, warm-toned | Supply |
| Services/Usluge imagery | 4 photos (university, classroom/book, camp/youth, Spanish city life) in the same warm grade | Supply, or request generation |
| Elite Guide article covers | 12 × 1600×900, consistent grade | Supply, or use a typographic cover (no photo) as fallback |

All photos are color-graded to the warm palette, exported AVIF + WebP, and stored in `public/imgs/elite/`. Old `public/imgs/brand/` assets are removed once nothing references them.

---

## 6. i18n plan
- Namespaces stay the same (`common`, `home`, `about`, `elite-guide`, …), but **homepage keys are rewritten** under new prefixes (`home.hero.*`, `home.intro.*`, `home.services.*`, `home.banner.*`, `home.why.*`, `home.process.*`, `home.faq.*`, `home.aboutTeaser.*`). That avoids silently inheriting old strings. Old keys are deleted in cleanup.
- Navigation config keys go in `common.nav.*` (labels for dropdown items included).
- Serbian = PDF verbatim (typography fixed: real em dashes, „ " quotes, € spacing such as "900 €").
- **English and Spanish**: drafted during implementation, then **reviewed by the client** (Q11). Italic emphasis is placed per language via `<em>` in strings.
- Article bodies: sr always; en/es where available (the `availableLocales` mechanism already exists).
- A CI check script (`scripts/build/check-i18n-keys.mjs`, if one doesn't exist) fails the build when a key is missing in any of sr/en/es.

---

## 7. Accessibility and quality bars
- Contrast rules from §1.3 are enforced in review: champagne is never used as text on light, and terracotta only at ≥24px.
- Focus ring: 2px champagne on dark, 2px bordo on light, 2px offset, always visible on keyboard focus.
- Touch targets ≥ 44px. Nav dropdowns are fully keyboard-operable (Radix), and `Esc` closes them.
- Heading order: one H1 per page. Section titles are H2, cards H3.
- Decorative images (leaf, skyline, dividers) are `aria-hidden`. The hero photo gets meaningful alt text in 3 languages.
- `prefers-reduced-motion`: all transitions are disabled or instant.
- **Performance budget**: LCP < 2.0s (4G), CLS < 0.05, public-route JS increase ≤ 25 kB gzip, fonts ≤ 2 variable files (+ italic) with `font-display: swap` and preload of the serif.

---

## 8. Execution phases

| Phase | Scope | Output | Depends on |
|---|---|---|---|
| **P0 — Decisions and assets** | Answers to §11, assets from §12, missing section designs | Signed-off inputs | You |
| **P1 — Foundations** | `elite.tokens.css`, Tailwind `ee-*` namespace, fonts, `.ee-theme` scope in `PublicLayout`, retire the Vibrant scope from public routes, update CLAUDE.md rules section, save the reference mock | Tokens + empty themed shell | P0 (fonts, Q4) |
| **P2 — Primitives** | §3.1 + §3.2 components + stories | Storybook "Elite/Primitives" | P1 |
| **P3 — Navigation and footer** | Header, MainNav + dropdowns, MobileNav, LanguageSwitcher, Footer, `navigation.config.ts` | Working chrome on all public routes | P2, Q2, Q7 |
| **P4 — Homepage** | Sections 1–8 + sr copy + en/es drafts | Homepage pixel-matched to the mock | P3, hero asset |
| **P5 — Inner pages** | Usluge, O nama, Elite Guide hub + article layout + content diff, FAQ, Kontakt reskin | All public pages on the new system | P4 |
| **P6 — i18n completion** | en/es review round, key-parity check | 3 languages complete | P5, Q11 |
| **P7 — QA and visual match** | Pixel-diff vs mock, a11y audit (axe), Lighthouse, responsive screenshots 390/768/1024/1280/1536, Safari/Firefox/Chrome, e2e baseline green | QA report | P6 |
| **P8 — Cleanup** | Delete unused `components/marketing/*`, `marketing.tokens.css`, old assets and old i18n keys; update docs and the implementation matrix | Lean codebase | P7 |

P2 and P3 can run in parallel once tokens land. P5's article content diff can start any time.

---

## 9. Verification: "identical to the image"
1. **Pixel overlay**: a Playwright script (`scripts/uiux/compare-homepage-mock.mjs`) renders `/` at **1536×1024, DPR 1** with fonts loaded and animations disabled, screenshots it, and runs `pixelmatch` against `reference/homepage-mock.jpg`. It outputs a diff image plus a mismatch %. The image regions will never match 1:1 unless the exact source photo is supplied, so **photo regions are masked**. Target: ≤ 3% mismatch on non-photo regions.
2. **Measurement checklist**: header height, container edges, H1 size and baseline, button sizes and radii, card size and gutter, eyebrow rule length. Each is checked against the mock with a ±2px tolerance.
3. **Dropdown states**: separate screenshots with each dropdown open, compared to its crop of the mock.
4. Responsive screenshots at 390/768/1024/1280/1440/1536 for review (no mock exists for these; see Q1).
5. Regression: `npm run lint`, `tsc`, the existing E2E suite, and a screenshot of the authenticated dashboard before and after to prove it is unchanged.

---

## 10. Risks
| Risk | Mitigation |
|---|---|
| The mock is likely AI-generated (both dropdowns open, odd italic split in "Od *prvog* koraka", stylised Metropolis building) and the exact photo may not exist in high resolution | Get the original asset or a licensed equivalent; mask photo regions in the pixel diff |
| Exact typefaces in the mock are unknown | Q4: confirm with the designer, otherwise approve the proposed pairing from a side-by-side specimen at mock sizes |
| Below-fold sections and mobile have no design, so "identical" is undefined there | Q1: supply designs, or approve that these are extrapolated from the mock's system (a specimen page is delivered for sign-off before P4 finishes) |
| PDF vs mock conflicts (checkmarks, 3 vs 4 services, intro section) | Q3/Q6/Q7 |
| en/es copy quality | Client review in P6 |
| SEO change (titles, slugs, structured data) | Keep existing routes; refresh meta, OG images, `sitemap.xml`, `hreflang` |

---

## 11. Open questions (blocking items marked ★)

1. ★ **Below-the-fold and mobile designs.** The mock ends at the banner. Do designs exist for: Mogućnosti intro, Zašto Elite Education, Vaš cilj. Naš plan, FAQ, O nama teaser, footer, mobile header/menu, and the inner pages? If not, may I extrapolate them from the mock's visual system and deliver a review page first?
2. ★ **Language switcher and login.** Neither appears in the mock, but the site needs SR/EN/ES and a student/professor login. Where should they go? (Proposal: small "SR · EN · ES" and "Prijava" text links on the far right of the header, before the gold CTA, and inside the mobile menu.)
3. **"Mogućnosti počinju dobrim izborom."** The PDF puts it between the hero and the services, but the mock goes straight from the hero to the services. Keep it (where?) or drop it from the homepage?
4. ★ **Fonts.** Do you know the exact fonts used in the mock (or does the designer have them)? If not, do you approve Source Serif 4 + Source Sans 3 after a specimen comparison? Is the nav serif or sans?
5. **Icons.** Are lucide line icons acceptable, or does the brand have custom icons?
6. ★ **Service card 01 checkmarks.** The PDF says "keep the three checkmarks (izbor fakulteta, priprema dokumentacije, prijava na fakultet)", but the mock card has none. Which wins? (If included, all three cards should get equal-height lists for balance.)
7. ★ **Navigation targets and the 4th service.**
   - Usluge dropdown has 3 items, but the PDF lists 4 services ("Španija je u Vašim planovima?"). Add it to the dropdown? What is its short name?
   - Elite Guide → "Blog" = the hub `/elite-guide`? "Španija iz prve ruke" = which page: the "Priče i iskustva" stories, or the 4th consultation service? "Često postavljana pitanja" = `/faq`?
   - The homepage banner "Saznajte više" and the "Kako izgleda saradnja" button point where?
   - "Zakažite konsultaciju" goes to the existing contact/consultation form, or to a booking calendar?
8. **FAQ answers.** Should each homepage FAQ answer link to its full Elite Guide article?
9. **Kontakt page.** There is no copy in the PDF. Keep the existing multi-step consultation form (reskinned) and contact details? Please send the email, phone, social links and address (if any) for the footer.
10. **Service URLs.** One `/services` page with anchors, or separate pages (`/services/studije-u-spaniji`, …)? Separate pages are better for SEO but need more copy per page.
11. **English/Spanish copy.** Do approved translations exist, or should I draft them for your review?
12. **Brand name in the header.** The mock uses "ELITE EDUCATION — JEZIK, OBRAZOVANJE, MOGUĆNOSTI". Is the tagline translated in en/es ("LANGUAGE, EDUCATION, OPPORTUNITIES" / "IDIOMA, EDUCACIÓN, OPORTUNIDADES") or always Serbian?

## 12. Assets needed from you
- [ ] Logo as **SVG** (monogram + full lockup; light and dark versions), favicon source
- [ ] Hero photo at full resolution (≥ 2880px wide) + mobile crop, with usage rights
- [ ] Foreground leaf cutout (transparent), or confirm we drop it
- [ ] Skyline line-art illustration as **SVG**
- [ ] Founder portrait (O nama)
- [ ] Photos for the 4 services and (optionally) the 12 Elite Guide articles
- [ ] Font names or files (if licensed fonts are used)
- [ ] Designs for the sections and breakpoints listed in Q1 (Figma link is ideal: tokens and spacing can then be read exactly)
- [ ] Contact details and social links for the footer
- [ ] The PDF itself, committed to `docs/redesign/reference/` so the copy source is versioned

---

## 13. Reuse governance: how inner pages are guaranteed to reuse the homepage components

Reuse is enforced by **structure, data and tooling**, not by memory or good intentions. There are seven layers; layers 1–4 are automatic.

### 13.1 Build order: library first, pages second
1. P2/P3 build the components in `components/elite/` with stories, **before** any page.
2. P4 builds the homepage **only by composing** library components.
3. P5 builds the inner pages the same way. If an inner page needs something the library lacks, the library is extended first (new component or new variant + story), and then the page uses it. **No page-local UI.**

### 13.2 Single source of truth for content (data configs)
The repeated content lives in typed config files in `src/components/elite/config/`. Every place that shows it **renders from the same config**, so the pages can't drift apart.

| Config | Consumed by |
|---|---|
| `services.config.ts`: id, anchor, icon, numeral, i18n keys (title, tagline, short text, short checklist, full bullets, closing line, CTA) | Usluge dropdown, mobile menu, homepage `ServiceCardGrid`, Usluge page `ServiceDetail` ×4, footer links |
| `navigation.config.ts`: top-level items, dropdown children, icons, routes | `MainNav`, `MobileNav`, `SiteFooter` |
| `values.config.ts` (4 values), `process.config.ts` (4 steps), `faq.config.ts` (questions → article slugs) | Homepage + O nama + FAQ page |
| `ctas.ts`: named CTA targets (`consultation`, `services`, `about`…) | Every Button that links somewhere, so a route change is a one-line edit |

Adding a service (as with the 4th one) means one config entry, and the dropdown, Usluge page and footer all update.

### 13.3 One import surface
- `src/components/elite/index.ts` is a barrel that exports the whole public API. Pages import **only** from `@/components/elite`.
- ESLint `no-restricted-imports` on `src/pages/public/**` and `src/components/elite/**` blocks:
  - `@/components/marketing/*` (the retired Vibrant system)
  - `@/components/ui/*` (app-only primitives, a different visual language)
  - deep imports into `@/components/elite/*/…` (forces the barrel)

### 13.4 Pages contain no styling
- An ESLint rule on `src/pages/public/**` restricts `className` to layout utilities (grid/flex/gap/order/col-span). Colors, fonts, radii, shadows and arbitrary values (`[#…]`, `[17px]`) are **lint errors** in pages. Visual decisions can only live in components, which is exactly where reuse happens.
- A token guard script (`scripts/build/check-elite-tokens.mjs`, run in `npm run lint`) fails if any raw hex/rgb/hsl appears outside `src/styles/elite.tokens.css`.

### 13.5 Variants instead of copies
When a page needs something slightly different (a smaller hero, a card without a numeral, a light banner), it gets a **variant prop** through `cva` (`<HeroSplit size="compact">`, `<Card surface="cream">`, `<FeatureBanner tone="cream">`), never a copied component. Rule of thumb: if two pieces of JSX share more than ~70% of their structure, they are the same component with a variant.

### 13.6 Storybook as the catalog
- Every component and variant has a story under `Elite/Primitives`, `Elite/Navigation`, `Elite/Sections`.
- A dev-only `/design-preview` route renders all sections stacked with real copy. It is the review page from Q1 and the visual catalog that page authors (human or agent) check before building.
- A short `src/components/elite/README.md` lists every component with a one-line "use when" and a screenshot.

### 13.7 Rules for agents and reviewers
- CLAUDE.md gets an **"Elite Education — Public Site Rules"** section (replacing the Vibrant rules): compose from `@/components/elite`; extend the library before a page; config-driven content; tokens only in the token file; i18n in sr/en/es.
- PR checklist (also used by `/code-review`): no new component under `pages/`; any new library component has a story; new strings exist in all 3 locales; screenshots at 390/1536.

### 13.8 Measuring it
At the end of P5, a small report lists, per public page, the library components it uses and any lint exceptions. Target: **zero** page-local styled elements and **zero** lint suppressions in `pages/public/**`.
