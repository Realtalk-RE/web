# Site menu and site map

On computers and tablets (768px and wider) the first tab in the header is **Menu**. Clicking it opens
a panel down the left side, under the header, that sits over the page; the page does not move.
Clicking Menu again, pressing Escape, clicking outside the panel or going to another page closes it.
The panel lists
Map, Calculators, Deal funnel, Learn and Podcasts as headings that open to show the specific
features under each, then a **More** group (Today's rates, Free guides, Ask David, Mentorship,
People, What did you pay?, Manager reviews, How we check, RealTalk Plus, Send feedback), then a link
to the whole site map. Feed is left out on purpose. Deal funnel holds the Deal
pipeline with its four buying stages (Watchlist, Analyze, Offer, Escrow, each linking to its
column on `/deals#<stage>`), My doors, Support services and Wishlist. The tab for the page you are on starts open; the rest start closed.

The tabs give the broad sections; the menu gives the specific places inside them. For example, Map
opens to Markets, Compare cities on the map, Discover markets, Compare markets and RealTalk
Recommends.

On phones the menu button opens the slide-out drawer. It has the same sections in the same order,
under the account row: "Subscribe" is the one main button and "Log in" the quiet one. Your watched
markets and Send feedback follow the sections.

**Site map** (`/site-map`) is the link at the foot of the menu, not a tab. It opens a page that
shows the same lists all at once, one column per tab, with the pages that fit no tab along the
bottom.

Code: the lists are `MENU` and `MENU_EXTRAS` in `src/lib/nav.js`. The sections are
`src/lib/SiteMenu.svelte`, placed by `src/lib/RailHost.svelte` in the desktop panel and inside the
phone drawer (`SideRail`); whether it is open lives in
`siteMenu` in `src/lib/rail.svelte.js`.
The site map page is `src/routes/site-map/+page.svelte`, drawn by `src/lib/SiteMap.svelte`.

"My doors" is now called **Deal funnel** everywhere on the site. Its address is still `/portfolio`.

There is no Deals tab. The Deal funnel tab opens `/deals` and covers three pages, which share a row
of tabs at the top (`src/lib/vault/FunnelTabs.svelte`, list `FUNNEL_TABS` in `src/lib/nav.js`):
Deal pipeline (`/deals`, the four buying stages), My doors (`/portfolio`) and Support services
(`/services`). Support services lists paid help members will be able to buy, such as direct mail
and finding owner addresses (`src/lib/vault/services.js`); each one says "Coming soon" until it can
be bought. All three pages are headed "Deal funnel"; the browser tab names the page. On My doors, the
Demo / My portfolio picker sits beside the tabs. Squad invite counts now show on the Deal funnel tab.

The Map tab works the same way. Four pages share a row of tabs (`src/lib/MapTabs.svelte`, list
`MAP_TABS` in `src/lib/nav.js`): Map (`/map`), Markets (`/map/markets`), Compare
(`/map/markets/compare`) and RealTalk Recommends (`/map/markets/recommended`). Markets is the full
market research page (`src/lib/learn/markets/MarketResearch.svelte`): the globe and the two-minute
quiz, city and zip search, our picks, and the primary, secondary and tertiary markets with their
scores, sort and Compare. It replaces the Research markets pop-up that used to float over the map.
Old `/map#research`, `/learn/markets` and `/map/markets/find` links open it.

## Deal pipeline steps

The pipeline has four stages: Watchlist, Analyze, Offer and Escrow. Analyze, Offer and Escrow
each have steps (`src/lib/vault/steps.js`), and each step has buttons for the help the site
offers: calculators filled in with the deal's numbers, Manager reviews, What did you pay?, Ask
David, The One Brokerage and Coast to Coast Getaways (marked as David Greene companies).

- The top of each column opens a list of its steps, so the board works as a guide with no deals.
- Each card shows its next step. When a stage's steps are done, the card offers "Move to" the
  next stage. Watchlist cards offer "Start analyzing".
- Escrow cards have "Closed", and the last Escrow step has "Closed: add to My doors". Either one
  adds the property to My doors with its numbers filled in, and the deal leaves the board.
- The deal page lists every stage's steps with tick boxes, and members can add their own.
