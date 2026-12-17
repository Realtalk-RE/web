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

### Phones

Phones are in better shape: almost every page uses a 16px edge and nothing scrolls sideways.
Left to fix: three pages with an 8px right edge (My doors, Rentals, Funnel), the nav row that
cuts off "Learn" with no fade, and the same title, spacing and control-size issues as desktop.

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
