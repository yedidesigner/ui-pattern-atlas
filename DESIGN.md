# Design System

YEDI UI GAME is a game for learning UI patterns, built on the UI Pattern Atlas catalog
(MIT License; see the footer attribution). The chrome is a bold arcade board: a deep
indigo hero panel with a progress ring, chunky rounded cards on hard offset shadows,
pressable pill buttons, stage-node world cards, and violet/pink/sunny/mint accents over a
faint dot grid. It must not read as a recoloured dictionary — layout, type scale and
card structure carry the game feel, not colour alone. The patterns themselves stay as
they are; only the frame around them is the game's.

Tokens live in [`src/app/styles/global.css`](src/app/styles/global.css) (`@theme`). Use the
token names below in class names, never raw values. `src/app/styles/designTokens.test.ts`
fails on raw hex colours, default palette colours, default type steps and arbitrary
font sizes or radii in site chrome.

**Scope.** These tokens are for the site chrome only. Components in
`src/shared/ui/patterns/` and the catalog demos and thumbnails use the default Tailwind
palette so they can be copied into any project.

## Colour

Light and dark themes. The site follows the operating system until the visitor presses the
sun/moon toggle in the header; the choice is stored per browser and applied to `<html data-theme>` before first
paint (inline script in `index.html`). Only colour values change between themes, never class
names. Use the `dark:` variant only when a role genuinely needs a different utility.

| Token            | Light                   | Dark      | Role                                                                |
| ---------------- | ----------------------- | --------- | ------------------------------------------------------------------- |
| `paper`          | `#f4f6ff`               | `#101226` | Page background, text on `ink`                                      |
| `ink`            | `#1b1e3b`               | `#eceeff` | Primary text, primary button, focus outline                         |
| `graphite`       | `#4f5680`               | `#aab0d8` | Secondary text, meta, inactive navigation (≥ 5.9:1)                 |
| `subtle`         | `#838bb3`               | `#7d84ad` | Placeholders and disabled text only                                 |
| `rule`           | `#dde1f5`               | `#262a4d` | Dividers and section rules                                          |
| `rule-strong`    | `#aeb6e0`               | `#454b7d` | Input borders, resting link underline                               |
| `field`          | `#e7eaff`               | `#1a1d3d` | Card thumbnail surfaces, selected tabs                              |
| `field-hover`    | `#d9deff`               | `#242852` | `field` under the pointer                                           |
| `marker`         | `#6d4aff`               | same      | Accent: selected category, search matches, learned badges, progress |
| `marker-ink`     | `#ffffff`               | same      | Text on `marker`                                                    |
| `surface`        | `#ffffff`               | `#191c3d` | Card surfaces sitting on the dot-grid `paper`                       |
| `hero`           | `#221a5e`               | `#2a2170` | Deep indigo quest panels (home hero, catalog hero, footer, result)  |
| `hero-deep`      | `#171040`               | `#0d0a2e` | Hard shadow under primary buttons and hero panels                   |
| `hero-ink`       | `#ffffff`               | same      | Text on `hero`                                                      |
| `hero-muted`     | `#c7c2ff`               | same      | Secondary text on `hero`                                            |
| `accent`         | `#ff5c8a`               | same      | Pink arcade accent: today's quest CTA, combo, wrong-answer count    |
| `accent-ink`     | `#ffffff`               | same      | Text on `accent`                                                    |
| `sunny`          | `#ffb020`               | same      | XP, streaks, progress ring, hint and reviewing badges               |
| `sunny-ink`      | `#4a2f00`               | same      | Text on `sunny`                                                     |
| `mint`           | `#12b886`               | same      | Learned stamps, correct answers, cleared stages                     |
| `mint-ink`       | `#ffffff`               | same      | Text on `mint`                                                      |
| `positive`       | `#047857`               | `#34d399` | "When to use" marks                                                 |
| `negative`       | `#be123c`               | `#fb7185` | "When not to use" marks                                             |
| `canvas`         | `#f1f2f4`               | `#dfe2e6` | Live demo stage. Stays light: demos are light-only UIs              |
| `canvas-raised`  | `#ffffff`               | `#f5f6f7` | Hover on `canvas`                                                   |
| `canvas-ink`     | `#1d1f23`               | same      | Text on `canvas`                                                    |
| `canvas-muted`   | `#5f6670`               | same      | Secondary text on `canvas`                                          |
| `canvas-danger`  | `#c4202b`               | same      | Errors and destructive actions in demo services                     |
| `canvas-success` | `#157038`               | same      | Met rules and finished steps in demo services                       |
| `canvas-warning` | `#b54708`               | same      | Low stock and other cautions in demo services                       |
| `canvas-bank`    | `#2b63e0`               | same      | Brand colour of the bank in the money demo: main button, choices    |
| `canvas-market`  | `#c4480c`               | same      | Brand colour of the second-hand market demo: main button            |
| `canvas-office`  | `#0b7a5a`               | same      | Brand colour of the coworking demo: links, focused fields           |
| `canvas-music`   | `#6b3fd4`               | same      | Brand colour of the music demo: covers, next song                   |
| `canvas-budget`  | `#0e6f8a`               | same      | Brand colour of the budget app demo: add button, progress           |
| `scrim`          | `rgb(0 0 0 / .45)`      | same      | Backdrop behind modal UI (search palette)                           |
| `code-bg`        | `#1e1e1e`               | same      | Code block surface (VS Code Dark+)                                  |
| `code-fg`        | `#d4d4d4`               | same      | Plain code and code toolbar text                                    |
| `code-muted`     | `#8b8b8b`               | same      | Secondary code toolbar text                                         |
| `code-rule`      | `rgb(255 255 255 / .1)` | same      | Dividers and borders on `code-bg`                                   |

Syntax colours come from the shiki Dark+ theme and are not tokens. The copy-paste
components and thumbnails are light-only samples; they keep their own palette in both themes.

## Typography

| Family  | Font                     | Use                                                  |
| ------- | ------------------------ | ---------------------------------------------------- |
| `sans`  | Pretendard Variable      | All site chrome, headwords included                  |
| `serif` | Noto Serif KR (600, 700) | Pattern demos and thumbnails only, never site chrome |
| `mono`  | System monospace         | Code only                                            |

Headwords are told apart from body text by size, weight and tighter tracking. Keyboard hints
(`<kbd>`) are chrome too: give them `font-sans`, since Tailwind's base styles set them in
`mono`. Both web fonts are self-hosted from npm and split by `unicode-range`. Pretendard
loads with the first CSS; Noto Serif KR does not. A pattern whose demo or thumbnail uses
`font-serif` wraps that loader in `withSerifFont`, so the serif arrives with the sample. Korean
text wraps between words (`word-break: keep-all`).

| Token           | Size / line height / tracking | Use                                                |
| --------------- | ----------------------------- | -------------------------------------------------- |
| `text-jumbo`     | 64 / 1.04 / −0.035em          | Home hero headline (44 below `sm`)                 |
| `text-score`    | 36 / 1.1 / −0.02em            | Progress-ring percentage, mode glyphs              |
| `text-display`  | 44 / 1.15 / −0.025em          | Page titles (34 below `sm`)                        |
| `text-title`    | 28 / 1.25 / −0.015em          | Section and category headings; 24 / 1.3 below `sm` |
| `text-headword` | 19 / 1.4                      | Pattern names in cards and lists                   |
| `text-lead`     | 17 / 1.75                     | Intro paragraphs, pattern descriptions             |
| `text-body`     | 16 / 1.75                     | Body copy and guidance lists                       |
| `text-body-sm`  | 15 / 1.6                      | Card definitions, category tabs                    |
| `text-caption`  | 14 / 1.5                      | Meta, buttons, navigation                          |
| `text-micro`    | 12 / 1.4                      | Counts and keyboard hints                          |
| `text-code`     | 13 / 1.85                     | Code blocks                                        |

Weights: 400 body, 500 emphasis and section titles (`title`), 600 page titles (`display`) and
headwords. Pretendard thickens as it grows, so 700 is never used and 28px section titles
stay at 500. Paragraphs fill the width of
their content column (about 57rem on the detail page, ~55 Korean characters per line), so
text lines up with the preview and code blocks beside it.

## Spacing and layout

- Tailwind's 4px spacing scale, nothing off-scale.
- Page container: `max-w-page` (72rem), gutters `px-4` / `sm:px-6`.
- Pattern detail sections use `space-y-12` between sections and `mt-5` to `mt-8` within each.
  The previous and next pattern links sit at opposite edges with outward-pointing chevrons.
- The live demo stage has a fixed height, `h-preview` (24rem), so a demo changing state never
  moves the page. Keep each demo's tallest state within 288px of content; taller content
  scrolls inside the stage. User flow guides use the taller `h-preview-guide` (44rem) for a
  product gallery and its order form. Below `md` (768px) they stack in
  `h-preview-guide-stacked` (52rem). Switching controls keeps the stage height stable.
- The catalog grid is 1 / 2 / 3 / 4 columns with `gap-x-6 gap-y-10`. Content is left aligned.

## Shape and depth

| Token               | Value | Use                                                |
| ------------------- | ----- | -------------------------------------------------- |
| `rounded-tag`       | 8px   | Highlighter marks, keyboard hints                  |
| `rounded-control`   | 14px  | Small controls                                     |
| `rounded-input`     | 16px  | Inputs and selects                                 |
| `rounded-surface`   | 20px  | Preview fields, code blocks, choice buttons        |
| `rounded-card`      | 28px  | Game cards, hero panels, catalog cards             |
| `shadow-card`       | hard  | 6px offset shadow under cards                      |
| `shadow-card-hover` | hard  | 10px offset plus a soft lift on hover              |
| `shadow-press`      | hard  | 5px offset under primary buttons; press removes it |
| `shadow-overlay`    | soft  | Floating UI only (skip link, menus)                |

Cards are chunky: `surface` fill, 2px `rule` border, `rounded-card`, `shadow-card`, and a
1–1.5 step lift on hover. Buttons are pills; primary (`marker`) and accent (`accent`)
buttons sit on a hard shadow and translate down when pressed. The page background is a
faint dot grid over `paper`. Game feedback uses the `animate-pop`, `animate-shake`,
`animate-rise` and `animate-float` tokens, always paired with `motion-reduce:animate-none`.

## Components

Shared chrome primitives live in `src/shared/ui/primitives/`.

- **Button** (`Button`, `buttonClassName`): `primary` is a violet pill on a hard shadow for
  the one main action on a screen; `accent` is the pink version for today's quest;
  `quiet` is a bordered `surface` pill; `quietOnCanvas` is for the demo `canvas`; `icon`
  is a round icon-only button (always give it an `aria-label`). Router links that act as
  buttons use `buttonClassName`.
- **Links** (`textLinkClassName`): ink text, `rule-strong` underline that turns ink on hover.
  **Navigation links** (`navLinkClassName`): graphite, ink on hover, no underline.
- **Catalog navigation**: a sticky row of category tabs (All, Components, Screen patterns,
  UX psychology, Design styles, UI comparisons), each with its entry count in `micro` after the
  name. Only the selected tab has a `marker` background (with `marker-ink` text). While browsing, a topic index sits in
  a left column on wide screens: every topic on the page with its count, the current one on a
  `field` background with a `marker` dot, and the full topic index at the end. Narrower
  screens show the current topic and a "choose a topic" select under the tabs instead. During search, the index and picker filter ranked results by topic and show matching counts. Detail breadcrumbs link to both the parent category and the
  specific topic (small screens drop the first step); a separate return link restores the
  catalog query and filters.
- **Search input**: `rounded-input`, `rule-strong` border, ink border and ring on focus. The
  suggestions under it are pills: `rule` border on `field`.
- **Pattern card**: a chunky `rounded-card` tile (`surface`, 2px `rule`, `shadow-card`) that
  lifts and turns its border `marker` on hover. The looping thumbnail sits in an inset
  `rounded-surface` frame; a pattern the player has learned wears a rotated `mint` stamp
  badge ("학습 완료" / "Learned") on the frame. Below, a semibold headword (turning `marker`
  on hover) with the English term in `graphite`, an optional `service · scene` line, and a
  one-line definition. The game collection uses the same tile with a status badge.
- **Demo area**: on a detail page, "Preview" and "Code" tabs (ink underline on the selected
  one) over the demo stage, with "start over" at the right of the row. The code tab holds the
  implementation files; concept entries have no code tab. The section list on the right starts
  with the preview, and "similar patterns" (up to three from the same topic) sit under it; on
  narrow screens they close the page as one line.
- **Copy page**: split button below the definition on phones and right of the headword on wider screens (`rule-strong` border,
  `rounded-control`, graphite text with a `field` hover). The main half copies the page as
  Markdown for LLMs; the chevron opens a menu (`rounded-surface`, `shadow-overlay`) with the same
  copy action and a plain-text Markdown view. Arrow keys move, Escape closes.
- **Code block**: `code-bg` surface with Dark+ syntax colours, file tabs above.
- **Storybook** (`mise run storybook`) shows the site primitives with a light/dark toolbar and
  every copy-paste pattern component.
- **Theme toggle**: one `icon` button in the header. The icon shows the current theme (sun or
  moon); the label says what pressing it does.
- **Header**: a floating pill bar (`surface`, 2px `rule`, `shadow-card`) with the play-card
  logo, pill navigation (selected = `marker`), a live progress badge (learned/630 · XP,
  wide screens), search, GitHub, theme and language. The footer is a `hero` panel carrying
  the UI Pattern Atlas attribution.
- **Small-screen header**: the logo, the compact language button (KO or EN) and the site menu.
  A pattern page adds a back button for the previous results or parent topic and shortens the
  site name to "YEDI". Pages outside the catalog include the search palette button.
  On phones, scrolling down hides the header, category tabs and topic picker together.
  Scrolling up brings them back, with the catalog controls directly below the header.
  The site menu contains the full topic index, GitHub and the theme switch.
- **Language menu**: the last item in the desktop header, after a thin `rule` divider: the
  current language name and a chevron as a `quiet` button. It opens a small list (`rounded-surface`,
  `shadow-overlay`) linking the same page in each language, each name written in its own
  language. English pages add one `caption` line under the catalog suggestions and on the demo
  stage saying the demos use Korean UI copy.
- **Search**: the catalog (`/patterns`) opens with a `hero` panel: visible `h1`, the player's
  learned count, and a centred pill search box. The panel scrolls with the page. Once it scrolls out of view, a search
  button in the sticky category row returns to the box and focuses it, keeping the query and
  category. Back to top returns to the heading. On every page, ⌘K / Ctrl+K opens the search palette
  at the current scroll position. Outside the catalog, the header also has a button for the palette.
- **Focus**: 2px `ink` outline with 2px offset on every focusable element.

## Imagery and icons

- Inline 20×20 solid SVG icons in `currentColor`, `aria-hidden`, next to a text label.
- No photos or illustrations. Each pattern is shown by its own looping thumbnail, which
  replays the same use case as its detail page demo (see `AGENTS.md`).
- Motion: thumbnails loop and stop on their representative frame under
  `prefers-reduced-motion`; game feedback animations (`animate-pop` and friends) are
  disabled there too.
