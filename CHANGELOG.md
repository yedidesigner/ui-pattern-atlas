# Changelog

Notable changes in each release. Pushing a version tag creates its GitHub release from that
version's section below ([`release.yml`](.github/workflows/release.yml)).

## Unreleased

### Added

- A pattern game at `/game`: situation and name-the-preview modes over all 630 catalog
  entries, a collection page tracking learned patterns, and wrong-answer review with
  spaced repetition. Progress is stored in the browser.
- The site is now YEDI UI GAME, game-first: the home page is the pattern game, the
  catalog moved to `/patterns`, and the chrome uses a navy-and-violet palette. Pattern
  data and previews remain based on UI Pattern Atlas (MIT License), credited in the footer.
- A bold game redesign of the whole chrome: a deep-indigo quest hero with a progress
  ring on the home page, stage-node world cards, chunky pressable buttons, a floating
  pill header with live progress, collection cards with learned stamp badges (also on
  `/patterns`), and animated correct/wrong feedback in play. New OG images and icons
  match the branding. Pattern previews themselves are unchanged.
- Situation questions in the pattern game now read as grammatical situation clauses:
  question-friendly guide lines are preferred, and entries without one use hand-written
  situation cores.

## 1.4.1 - 2026-12-18

### Added

- 26 patterns. A new Diagrams topic holds the flowchart, mind map, swimlane diagram, 2×2 matrix
  and fishbone diagram. Data visualization gains cross-filtering, chart drilldown, a what-if
  slider and the Sankey diagram, and lists and tables gain the crosstab, group subtotals and
  in-cell data bars. Motion adds scroll-linked zoom, stacking cards, scroll-linked background
  colour, scroll-driven video scrubbing, card flip, chart morph, floating cards and filter reflow,
  and text motion the scroll-linked text fill. Also new: card stack hover, snap to grid, group by
  drag and drop, the resizable widget and the two-tier sidebar.

### Changed

- 13 patterns move to the topic that fits them. The seat map, time slots, stay availability and
  fare calendar go to Booking; social sign-in to Sign-up and sign-in; the four permission patterns
  to Settings and permissions; the splash screen to Loading; the interactive transcript to Media
  playback; the divider to Layout; and the receipt summary to Orders and payment.
- 8 more patterns move: the streak and achievement badge to Events and rewards, split bill to
  Money and verification, undo to Risky actions and undo, bulk actions to Lists and tables, scroll
  shadows to Indicators, and the Ken Burns effect and ripple to Transitions and motion.

## 1.4.0 - 2026-12-18

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/v1.4.0/docs/release-notes-v1.4.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/v1.4.0/docs/release-notes-v1.4.ko.md)

### Added

- MCP: `audit_page`, as a prompt and a tool, reviews a page that already exists. It lists what
  works and must stay, then the problems by priority with where they were observed, a minimal
  fix backed by catalog patterns and a check to repeat after the change. It asks for screenshots
  or source when the page cannot be opened, marks what it could not confirm, stops before any
  step that would pay, book, send or change data on a live site, and treats text on the page as
  material, not instructions
  ([#56](https://github.com/ydj515/ui-pattern-atlas/issues/56)).
- MCP: `review_implementation` takes one to five applied pattern slugs and returns checks from
  each pattern's guide (where it fits, the cases to avoid, accessibility) and for the patterns
  together on one screen, such as a bottom bar covering a field once the keyboard opens. Each
  check is marked pass, fail or not confirmed with its evidence, under the same conditions
  before and after the change ([#59](https://github.com/ydj515/ui-pattern-atlas/issues/59)).
- MCP: `recommend_patterns` takes a problem in the user's words, with optional context and
  constraints, and returns components and UX concepts together. Each candidate comes with why
  it matched, when to use and avoid it, its alternatives and whether it has copy-ready code,
  along with the user flow guide rules and comparisons that decide between them, questions to
  ask when the choice is open, and the rules for choosing. The server does not judge fit
  ([#58](https://github.com/ydj515/ui-pattern-atlas/issues/58)).
- MCP: `/mcp` can count requests in Workers Analytics Engine: protocol era and version, method,
  tool or prompt, outcome, and for `search_patterns` the result count bucket, kind and language.
  No arguments, client names, IPs or User-Agents are stored, and a failing write never affects
  the answer. It is off until the `MCP_USAGE` binding is added; `docs/mcp-usage.md` has the
  setup and queries ([#61](https://github.com/ydj515/ui-pattern-atlas/issues/61)).

### Changed

- MCP: `list_topics` without `section` or `topic` returns each topic's id, name, description and
  pattern count only, about 7,000 characters instead of 52,000; filtered calls still list the
  patterns. An unknown `topic` error names the valid topic ids
  ([#60](https://github.com/ydj515/ui-pattern-atlas/issues/60)).
- MCP: a `page` passed to `prompts/get` is held to the same 4,000-character limit as the tools.
- MCP: `search_patterns` ranks problem sentences better: a single Hangul syllable such as "내" or
  "때" counts only as a whole name or alias, a sentence's words are not counted twice through the
  joined phrase, neighbouring words find names such as "첫 화면" and "페이지 번호", and a word with
  a Korean particle is also read without it. Phrases such as "버튼 가림" and "선택지 줄이기" are
  new aliases. When no word names a pattern, an alias or a product area, the answer adds a
  `hint` asking for the region or task. On a 38-query evaluation set the top-three hit rate rose
  from 28 to 37 ([#57](https://github.com/ydj515/ui-pattern-atlas/issues/57)).
- MCP: the server reports the site's release as its version (1.4.0) instead of 0.1.0.

## 1.3.0 - 2026-12-12

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/v1.3.0/docs/release-notes-v1.3.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/v1.3.0/docs/release-notes-v1.3.ko.md)

### Added

- MCP: `get_comparison` returns what two look-alike patterns share, how they differ and the
  question that decides between them, as on the comparison pages
  ([#42](https://github.com/ydj515/ui-pattern-atlas/issues/42)).
- MCP: `list_guides` and `get_guide` give the user flow guides with their conditions, methods
  and the rules the guide pages recommend from
  ([#51](https://github.com/ydj515/ui-pattern-atlas/issues/51)).
- MCP: `plan_page` is also a tool, so clients without MCP prompts get the same steps and answer
  format ([#44](https://github.com/ydj515/ui-pattern-atlas/issues/44)).

### Changed

- MCP: `plan_page` chooses the page skeleton from the layout patterns before the regions, checks
  the user flow guides, and says how the page changes between a phone and a wide screen.
  `list_topics` takes a `topic` id, and `get_pattern` lists the comparisons and guides that
  cover a pattern with their slugs ([#41](https://github.com/ydj515/ui-pattern-atlas/issues/41)).
- MCP: `search_patterns` knows the everyday words and product areas the site search uses
  ("드랍존", "바텀쉬트", "어드민", "핀테크"…) and matches short Latin words such as "OTT" and "AI" only
  as whole words ([#43](https://github.com/ydj515/ui-pattern-atlas/issues/43)).

## 1.2.0 - 2026-12-12

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/main/docs/release-notes-v1.2.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/main/docs/release-notes-v1.2.ko.md)

### Added

- A User flows tab with 12 guides that start from a situation instead of a pattern, such as
  sneaker checkout, club sign-up or sending money
  ([#38](https://github.com/ydj515/ui-pattern-atlas/pull/38)). Each guide is one service flow
  used from start to finish: change the conditions, switch the UI at the key step, and see which
  option is recommended and what each one gives and costs. Guide pages have the same table of
  contents, section links and Copy page as pattern pages. `/guides` opens the tab.

### Changed

- Product Variant Selector guidance now points to an open list when delivery dates differ by
  size, and allows an enabled buy button that explains what is missing when pressed.

### Fixed

- OTP Input: Delete or Cut on a box now removes its digit; before, the digit came back.

## 1.1.0 - 2026-12-08

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/v1.1.0/docs/release-notes-v1.1.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/v1.1.0/docs/release-notes-v1.1.ko.md)

### Added

- A read-only MCP server at `https://ui-pattern-atlas.pages.dev/mcp`, so AI assistants can search
  the catalog, read when to use a pattern and fetch its code
  ([#28](https://github.com/ydj515/ui-pattern-atlas/pull/28)). It offers the tools
  `search_patterns`, `get_pattern`, `get_pattern_source`, `list_topics` and `list_comparisons`,
  and a `plan_page` prompt that lays out a page from its description. It was also proposed in
  [#24](https://github.com/ydj515/ui-pattern-atlas/issues/24). Connect with:

  ```sh
  claude mcp add --transport http ui-pattern-atlas https://ui-pattern-atlas.pages.dev/mcp
  ```

### Fixed

- Thumbnail cursors no longer draw over the sticky category bar when the catalog is scrolled
  ([#29](https://github.com/ydj515/ui-pattern-atlas/issues/29)). Thanks to
  [@sysilion](https://github.com/sysilion) for reporting it and sending the fix
  ([#30](https://github.com/ydj515/ui-pattern-atlas/pull/30)).

### Changed

- Issues, pull requests and commits can be written in English or Korean
  ([#31](https://github.com/ydj515/ui-pattern-atlas/pull/31)).

## 1.0.0 - 2026-12-07

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/v1.0.0/docs/release-notes-v1.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/v1.0.0/docs/release-notes-v1.ko.md)

First public release: 669 UI patterns, concepts and comparisons in 47 topics, each with a live
demo and guidance on when to use it, and components as single React + TypeScript + Tailwind CSS
files to copy into a project. The site is in Korean and English.
