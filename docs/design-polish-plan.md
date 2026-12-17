# Design polish master plan

Written 2026-12-17. Goal: make the site look finished. Same pages, same things in the same
spots. Only size, spacing and alignment change. Blue stays the one accent. The reference for
feel is public.com: one centered frame, big confident type, lots of air, few surface styles.

## How this was checked

The app was run locally with no API behind it, and 51 pages were opened at 1440px and 390px
wide (plus five at 1920px). Left edge, right edge, page title size and the gap above the title
were measured on each. Not seen: signed-in pages, and anything that needs live data (feed
cards, charts, listings, episodes). public.com could not be opened from the build sandbox, so
the target below is from knowledge of that site, not a fresh look.

## What is wrong today

### 1. There is no shared page frame

Every page sets its own padding. 75 pages, about 60 different padding rules.

| Desktop left edge | Pages                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------ |
| 48px              | Most: Deal funnel, My doors, Learn, Research markets, Site map, Guides, Polls, legal pages |
| 24px              | Header logo, footer, Calculators, Discover Markets, Topics                                 |
| 12px              | Feed                                                                                       |
| 227px             | Market page (Phoenix) hero and body                                                        |

So the logo sits at 24 and most page titles sit at 48. Nothing lines up down the screen.

### 2. Nothing has a maximum width

Content runs to the window edge. At 1920px the Deal funnel board stops at 1300 and leaves 600px
empty, the markets grid stretches to five very wide tiles, and the footer puts the brand at the
far left and the links at the far right. The width tokens exist (`--rt-width-max` is 1216px)
but only six rules use it.

### 3. The header is off balance

The search box is not centered (its middle is 80px left of the page middle). "Sign in" ends
about 130px short of the right edge because a slot is held open for the account button. The
logo row and the nav row use different left insets (24 and 36).

### 4. Page titles come in four styles

| Style         | Where                                                |
| ------------- | ---------------------------------------------------- |
| 32px semibold | Most pages                                           |
| 28px bold     | Feed, Podcasts, Videos, Forums, Rates, Notifications |
| 48px semibold | Market page                                          |
| 20px semibold | Construction, Staff                                  |

The gap above the title is 16, 19, 32, 39 or 48px depending on the page.

### 5. The type scale is too small and has holes

Only four sizes are in use: 12, 14, 20, 32. Body text is 14px on a 1440px screen, which reads
as cramped next to the reference. There is nothing between 20 and 32, so pages jump from
"small" to "huge". On Calculators every row label is 20px semibold, so nothing stands out.
On the Feed, the filter value ("All") is 20px beside a 12px label.

### 6. Vertical spacing has no rhythm

Gaps between sections range from 16 to 80px with no pattern. Sub-tabs (Deal pipeline, My
doors) sit 16px right of the title above them, and sit 40px under the title on one page and
20px on the next. On phones the calculator wizard card opens with about 150px of empty grey
above its first line.

### 7. Controls and surfaces come in too many sizes

- Buttons are 32, 40, 44 and 48px tall with no rule for which goes where. Calculator mode
  buttons have their own raised style.
- Cards mix a hairline border, a grey fill and a shadow, with corner radii from 0 to 28px.
  Feed empty boxes have square corners on phones and round ones on desktop.
- "Didn't load" states use two layouts (grey box, and centered icon).
- The Learn page's dark "training system" panel is a different visual language from the rest.

### 8. Eighteen breakpoints

768px is the main one, but 480, 639, 640, 832, 1023, 1024, 1025, 1199, 1280 and others also
appear. Layouts change at slightly different widths from page to page.

### 9. Too many lines, and cards inside the feed

Added 2026-12-17 after the owner's review. The site has 143 hairline border rules. On the
Feed at 1440px one screen shows: a rule under the header, a rule under the filter row, two
vertical rules between the three feeds, a rule under each item, an outline on each Start here
tile, an outline on the search box and on "Open market", and grey boxes with their own radius
for the empty states. Feed items are separated by a rule and some are also boxed
(`FeedCard` draws a grey rounded box, and one variant adds a blue left bar). An item in a
feed should not also be a card.

### 10. Toggles come in several designs

The design system has one `Toggle` (44 by 24px track). The Learn page hand-builds its own
"Training mode / Learning mode" switch in a different size and a different blue. Elsewhere the
same two-way choice is drawn as a segmented control (Monthly / Yearly), as underlined text
tabs with dividers (Deal pipeline | My doors), as raised buttons (calculator modes) and as
pill tabs over the map (Cash flow, Growth). Five looks for "pick one of these".

### 11. The menu is three different things

- Desktop "Menu" opens a left column of sections that pushes the page right, so the page
  title moves from 48px to 288px and the deal board is cut off at the right edge.
- The phone menu button opens a drawer with different content: Log in, Subscribe, five
  markets, Free guides, Ask David, Mentorship. None of the six main sections are in it.
- "Site map" in the header and a layers icon at the top of the Feed are two more ways in.
- The drawer stacks "Log in" and "Subscribe" as two equal full-width blue buttons.

### 12. The chart does not line up with the text around it

On the Feed the rent chart's line runs from one column edge to the other, but its dotted
background starts a few pixels in and stops a few pixels short, and there is no left axis or
value scale, so the line, the dots and the heading above do not share edges. On phones the
Feed uses a 12px edge while every other page uses 16px, so the chart also sits off the page's
own grid. Only the Feed rent chart was seen with data; the other charts still need checking.

### Phones

Phones are in better shape: almost every page uses a 16px edge and nothing scrolls sideways.
Left to fix: three pages with an 8px right edge (My doors, Rentals, Funnel), the nav row that
cuts off "Learn" with no fade, and the same title, spacing and control-size issues as desktop.

## Feature by feature

Added 2026-12-17. What each main feature needs. No words, data or features change, and
nothing moves to a different place. Each line is a size, spacing, colour or surface fix.

### Feed

- [x] Use the 16px phone edge and the shared desktop frame instead of its own 12px edge.
- [x] Filter row: the value ("All") is 20px beside a 12px label. Make both one size.
- [x] Start here tiles: drop the outline, keep the icon and text.
- [x] Posts and stories: plain rows, one separator, no box.
- [x] Tool cards ("Run the numbers on a deal"): an outlined card with a grey box inside it and
      an outlined button inside that. Three nested surfaces. Reduce to one.
- [x] Loading skeletons: match the shape of the rows they stand in for.
- [x] "Didn't load" boxes: one style, same radius on phone and desktop.
- [x] The scroll track and layers icon at the far left edge: move onto the frame or remove.

### Fed watch (the break across the feeds)

Today it is a grey band (`--rt-wash`) that runs edge to edge with 0px above, below and beside
it. It touches the feed items above and below, so it reads as a patch laid over the forum, not
a break between sections. Inside it, the dates strip has a grey outline on the grey band, and
its two stories are divided by rules. On desktop a white tool card sits flush against it with
a vertical rule between.

- [x] Give it space on all sides: 32px above and below on phones, 48px on desktop, and the
      page gutter left and right, so the feed visibly stops and starts again.
- [x] Make it one rounded block (card radius) instead of an edge-to-edge band.
- [x] Colour: replace the flat grey with the accent wash the tokens already define
      (`--rt-screen-tint` over paper), so it reads as a RealTalk moment, not a disabled area.
- [x] Dates strip: no outline. Larger date, quiet label.
- [x] Stories inside it: no rules between them.
- [x] The side tool card shares the block's top and bottom edges, with a gap, not a rule.
- [x] Apply the same treatment to every other break and spanning widget in the feed.

### Map

- [x] The Map | Markets | Compare tabs start at 40px. Put them on the frame.
- [x] Bottom left: the info button overlaps the "Set target" pill.
- [x] Right-side controls sit at two different insets (the compare button and the zoom stack).
- [x] Floating panels (search, "0 homes in this area") share one radius and one shadow.

### Calculators

- [x] Mode buttons (Cash flow, BRRRR, DSCR loan) are their own raised style. Use the standard
      segmented control or tabs.
- [x] The right column is nine outlined boxes in a row, every label 20px semibold. Make it a
      plain list: Body-size label, value right-aligned, one separator.
- [x] The left wizard card is a tall grey box with its content floating in the middle (about
      150px of empty grey above the first line on phones). Size it to its content.
- [x] "Skip" and "Continue" share a row at equal weight. One main, one quiet.

### Deal funnel, My doors, Support services

- [x] Sub-tabs sit 16px right of the title and at two different heights. Put them on the
      title's edge at one height.
- [x] Board columns are fixed width, so wide screens show a large empty area to the right.
      Let the four columns share the frame.
- [x] Empty columns are tall grey boxes that fill the screen. Size to content with a minimum.
- [x] The "How the watchlist works" disclosure uses the browser's default triangle.
- [x] My doors: the illustration band starts at 24px while the title starts at 48px.
- [x] Support services: two small cards alone at the left of a wide page. Size to the frame.

### Research markets, Discover Markets, market page

- [x] Research markets: the map sits in an outlined card. The layout rule says charts are
      never in a card. Remove the outline.
- [x] Discover Markets is the only main page on a grey ground. Use the paper ground, and
      lighten the outlined tiles to plain rows or borderless tiles.
- [x] Market page: the hero and body are inset 227px while everything else is at 24 or 48.
      On phones the hero fills the whole first screen before the city name appears.
- [x] Market page hero: when the photo fails, phones show the browser's broken-image icon.

### Learn and Training

- [ ] Learn's dark panel is a separate visual language (monospace caps, neon blue, its own
      switch). Owner decides: keep as a deliberate special, or restyle with site tokens.
- [x] Training uses a third tab style (four wide tabs with a thick underline).
- [x] Training rows are grey boxes with their own "Start" button style.

### Podcasts, articles, forums, profile

- [ ] Not seen with data. Screenshot with stubbed data in Phase 0, then list fixes here.
- [x] Podcasts' "didn't load" state is a third empty-state layout.

### Membership

- [x] The plan picker is drawn as a pop-up with a close button, but it is a page.
- [x] "Could not load pricing" is small red text at the bottom left of the card.

### Site-wide

- [x] There is no error page. A missing page shows "404 Not Found" in plain text at the far
      left with no frame. Add `src/routes/+error.svelte` on the frame, using the one error state.
- [x] Header, menu and footer: see sections 3 and 11.

## The target

One set of rules, written once, used by every page.

### Frame

|                                         | Phone | Tablet (768+) | Desktop (1024+) | Wide (1280+)                    |
| --------------------------------------- | ----- | ------------- | --------------- | ------------------------------- |
| Gutter                                  | 16    | 24            | 32              | 32                              |
| Standard page                           | full  | full          | full            | centered, max 1216              |
| Reading page (legal, articles)          | full  | max 640       | max 640         | max 640                         |
| Full-bleed page (Map, Feed, Deal board) | full  | full          | full            | full, inner header on the frame |

Header, page content and footer all use the same frame, so the logo, the page title and the
footer brand share one left edge and one right edge.

### Type

| Step    | Size / line                     | Use                                       |
| ------- | ------------------------------- | ----------------------------------------- |
| Hero    | 48 / 52                         | Market page name, big result numbers      |
| Display | 32 / 40 (28 on phones)          | Page title. One style, semibold           |
| Heading | 24 / 32                         | Section titles (new step)                 |
| Title   | 20 / 28                         | Card titles                               |
| Body    | 16 / 24 desktop, 14 / 20 phones | Paragraphs, row labels (new desktop size) |
| Small   | 14 / 20                         | Secondary text, table cells               |
| Meta    | 12 / 16                         | Labels, captions                          |

### Spacing

| Gap                            | Phone | Desktop |
| ------------------------------ | ----- | ------- |
| Header to page title           | 16    | 32      |
| Title to subtitle              | 8     | 8       |
| Title block to tabs or content | 24    | 32      |
| Section to section             | 32    | 48      |
| Heading to its content         | 12    | 16      |
| Card padding                   | 16    | 24      |
| Grid gap                       | 12    | 16      |

### Controls and surfaces

- Three control heights: 32 (chips, in-row actions), 40 (default buttons, tabs, icon buttons),
  48 (form inputs and the one main action on a page).
- One card: paper, hairline border, 24px radius (16 on phones), no shadow. Grey fill is for
  insets inside a card. Shadow is for things that float (menus, sheets, toasts).
- One empty state and one error state.
- Three breakpoints: 768, 1024, 1280.

### Lines, feeds, choices, menu and charts

- A list separates items one way only. Feed items are plain rows divided by space, or by one
  hairline, never both, and never inside a box. A card is for a single thing that stands on
  its own (a result, a plan, a tile you tap).
- Space does the separating first. A rule is added only where space is not enough. No rule
  sits directly next to another rule or a card outline.
- Two controls for choosing: `Toggle` for on or off, `SegmentedControl` for picking one of
  a few. Page-level sub-tabs use one tab style. Nothing else.
- One menu. The same sections, in the same order, on desktop and phone. On desktop it opens
  over the page and does not push it.
- A chart's plot area starts and ends on the same edges as the heading above it. Background,
  line, and first and last axis labels share those edges. Charts stay out of cards.

## Progress

2026-12-17, branch `claude/layout-text-sizing-m2g2ag` (web and design):

- Phase 1 tokens are in: gutter 16/24/32, `--rt-frame-inset` centers content at 1216px,
  Heading 24/32, Small 14/20, Body 16/24 from 1024px, Display 28/36 on phones,
  `--rt-section-gap` 32/48. No `PageFrame` component yet: `PageSheet` and `.rt-frame` carry
  the frame for now.
- Phase 2: header rows, footer, newsletter band, install band and disclosure sit on the frame.
  Search is centered. The hole right of "Sign in" is the Subscribe button held while the account
  loads, so it stays.
- Phase 3: every `PageSheet` page, the Feed, Calculators and Discover Markets sit on the frame
  with one title style and one gap above it. Error page added.
- Phase 4 items checked above. Learn's dark panel is untouched until the owner decides.
- Training's sub-tabs use the one tab style (`TopicRail` nav) and its rows are plain rows with a
  hairline between them and a 32px "Start" pill. The Learn mode choice and the calculator time
  horizon use `SegmentedControl`.
- Membership is a page: no close button, a hairline card with no shadow, and the pricing error
  sits under the main button.
- Menu: the desktop menu opens over the page and no longer pushes it, closing on navigation,
  Escape or a click outside. The phone drawer shows the same sections, with "Subscribe" as the one
  main button and "Log in" as the quiet one. "Site map" left the header and lives at the foot of
  the menu. The Feed's layers icon stays: it is the scroll-all-feeds handle, not a way into the
  site.
- Charts: `MarketChart` and `TrendChart` draw the plot, background and first and last axis labels
  on the same edges as the heading above them. `PriceChart` is the plan picker, not a data chart.
- Phase 5: `pnpm design:check` now fails on media queries outside 768, 1024 and 1280 (and the
  767, 1023 and 1279 max-width pairs) and on a `max-width` wider than 640px in a route file.
  Existing breakpoints are in the baseline and can only go down.

## The work, in order

Each phase ends with 390px and 1440px screenshots of the pages it touched, `pnpm lint` and
`pnpm test` passing, and the design baseline counts going down, never up.

### Phase 0. Set up and agree (small)

- Owner answers the open questions at the bottom.
- Add a screenshot script that opens the 51 audited pages at 390, 1440 and 1920 with a stubbed
  API so cards and charts have content. Save a "before" set. Every later phase is compared to it.

### Phase 1. Foundations in the design system (medium)

Done in `systems/design` in the hub repo, then `pnpm design:sync`. Never in the copies here.

- Tokens: Heading step, desktop body size, frame gutters per breakpoint, control heights,
  section gaps, breakpoint values in `tokens/layout.md`.
- New components: `PageFrame` (standard, reading, full-bleed), `PageHeader` (title, subtitle,
  action, tabs slot), `Section` (heading, optional action, content).
- No page changes yet, so nothing moves on the site.

### Phase 2. Site chrome (small)

- Header: put it on the frame, center the search, close the hole right of "Sign in", one left
  inset for both rows, fade on the phone nav row.
- Footer and newsletter band: on the frame.
- Menu: one set of sections for desktop and phone, opened as an overlay. Fold "Site map" and
  the Feed's layers icon into it. In the drawer, one main button and one quiet one.
- This alone fixes the top and bottom of every page.

### Phase 3. Move pages onto the frame (large, done in batches)

For each page: wrap in `PageFrame`, replace the hand-built title with `PageHeader`, delete the
page's own padding and max-width rules, use `Section` for the gaps. Order by how much people
see them:

1. Feed, and the feed-type pages (Topics, Forums, Rates).
2. Calculators: hub, wizard, results, saved. Row labels drop from 20px to Body.
3. Deal funnel, My doors, Support services, Wishlist, Vault.
4. Research markets, Compare, Recommends, Discover Markets, the market page.
5. Learn, Training, Construction, lessons, Podcasts, Videos, Guides.
6. Account, Settings, Notifications, Membership, Profile.
7. The long tail: legal, trust, companies, managers, people, polls, site map, feedback.

### Phase 4. Controls and surfaces (medium)

- Buttons, chips, tabs and inputs to the three heights. Fold the calculator mode buttons into
  the standard tab or segmented control.
- All cards to the one card style and radius.
- Fed watch and the other feed breaks: space on all sides, one rounded block, accent wash
  (see "Feature by feature").
- Feed: take the box off `FeedCard` and its variants so items are plain rows. Remove doubled
  rules (header plus filter row, item rule plus column rule).
- Stroke pass: go through the 143 hairline rules and delete each one that space can replace.
- Choices: replace the Learn page switch with `Toggle`, and move every pick-one control to
  `SegmentedControl` or the one tab style.
- Charts: one inset rule in `MarketChart`, `PriceChart` and `TrendChart` so plot, background
  and axis labels share the heading's edges.
- One empty state and one error state everywhere.
- Tables and lists: one row height and one cell padding.

### Phase 5. Lock it in (small)

- Extend `pnpm design:check` to fail on page-level `padding` or `max-width` outside
  `PageFrame`, and on any breakpoint other than the three.
- Run `pnpm design:baseline` to record the lower counts.
- Update `tokens/layout.md` and this repo's `AGENTS.md` layout rule to describe the frame.

## Risks

- Body text going from 14 to 16 on desktop makes dense screens taller (markets table,
  calculator results, deal board). Those keep Small (14) for cells.
- The e2e tests measure the feed columns touching each other and spanning widgets. Phase 3
  batch 1 has to keep those passing.
- Pushing main deploys to production. All of this lands on a branch and ships only with the
  owner's yes.

## Open questions for the owner

1. Centered 1216px frame on wide screens, or keep full width? The plan assumes centered.
2. Body text 16px on desktop? The plan assumes yes.
3. The Learn "training system" dark panel: keep as a deliberate special look, or bring it in
   line with the rest?
4. Phase 1 needs the hub repo (`systems/design`). It has to be attached to the session that
   does the work.
5. Any pages that should not be touched yet?
