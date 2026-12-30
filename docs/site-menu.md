# Site menu and site map

On computers and tablets (768px and wider) the first tab in the header is **Menu**. Clicking it opens
a column down the left side, under the header, and the page moves over to make room; clicking Menu
again (or pressing Escape) closes it. It stays open while you move between pages. The column lists
People, Map, Calculators, Deal funnel, Learn, Podcasts/Media and Events as headings that open to show the specific
features under each, then a **More** group (Today's rates, Free guides, Ask David, Mentorship,
What did you pay?, Manager reviews, How we check, RealTalk Plus, Send feedback), then a link
to the whole site map. Feed is left out on purpose. Deal funnel holds the Deal
pipeline with its five stages (Watchlist, Analyze, Offer, Escrow, Post closing, each linking to its
stage on `/deals#<stage>`), My doors, Support services and Wishlist. The tab for the page you are on starts open; the rest start closed.

The tabs give the broad sections; the menu gives the specific places inside them. For example, Map
opens to Markets, Compare cities on the map, Discover markets, Compare markets and RealTalk
Recommends.

On phones the menu button opens the slide-out drawer as before.

**Search** opens in place: the panel takes the exact spot of the header's search field and grows down.
Before anyone types it shows forum topics, people (`/people`), the busiest forum posts with their
reply counts, the newest articles, and markets to follow. Cmd+K or Ctrl+K also opens it. Code:
`src/lib/SiteSearch.svelte`. Scrollbars across the site are thin with no track, set once in
`src/routes/+layout.svelte`.

**People** (`/people`) is the second tab. `?near=me` is Near you, the members-by-city list.
`?show=` picks a list (`following`, `agent`, `lender`, `contractor`, `manager`) and `?city=` keeps
people within 100 miles of a city. Suggested for you matches the member's deals to nearby people in
the roles their squad is missing. The rules are in `src/lib/people/people.js`.

**Site map** (`/site-map`) is a link to the right of the search bar, not a tab. It opens a page that
shows the same lists all at once, one column per tab, with the pages that fit no tab along the
bottom. The spot beside the search bar is a `searchEnd` slot added to the header component
(`src/lib/components/Masthead/Masthead.svelte`); that change also has to be made in
`systems/design` or the next `pnpm design:sync` will undo it.

Code: the lists are `MENU` and `MENU_EXTRAS` in `src/lib/nav.js`. The column is
`src/lib/SiteMenu.svelte`, placed by `src/lib/RailHost.svelte`; whether it is open lives in
`siteMenu` in `src/lib/rail.svelte.js`.
The site map page is `src/routes/site-map/+page.svelte`, drawn by `src/lib/SiteMap.svelte`.

"My doors" is now called **Deal funnel** everywhere on the site. Its address is still `/portfolio`.

There is no Deals tab. The Deal funnel tab opens `/deals` and covers three pages, which share a row
of tabs at the top (`src/lib/vault/FunnelTabs.svelte`, list `FUNNEL_TABS` in `src/lib/nav.js`):
Deal pipeline (`/deals`, the four buying stages), My doors (`/portfolio`) and Support services
(`/services`). Support services lists paid help members will be able to buy, such as direct mail
and finding owner addresses (`src/lib/vault/services.js`); each one says "Coming soon" until it can
be bought. All three pages are headed "Deal funnel"; the browser tab names the page. On My doors, the
Demo / My portfolio picker sits beside the tabs. My doors opens on At a glance (total property
value over time, three stats and a short table), then Detailed look: one wide table of properties, with a
"Real Talk display / My original display" switch, Add a property and Import portfolio. Its screens share
the one address (`?add=choose`, `?add=new`, `?import=file`, `?edit=`, `?expenses=`). Optimize my portfolio
(`/portfolio/optimize`) is open to everyone during the beta. Talk to a professional
(`/portfolio/consult`) is built and switched off. Squad invite counts now show on the Deal funnel tab.

The Map tab works the same way. Four pages share a row of tabs (`src/lib/MapTabs.svelte`, list
`MAP_TABS` in `src/lib/nav.js`): Map (`/map`), Markets (`/map/markets`), Compare
(`/map/markets/compare`) and RealTalk Recommends (`/map/markets/recommended`). Markets is the full
market research page (`src/lib/learn/markets/MarketResearch.svelte`): the globe and the two-minute
quiz, city and zip search, our picks, and the primary, secondary and tertiary markets with their
scores, sort and Compare. It replaces the Research markets pop-up that used to float over the map.
Old `/map#research`, `/learn/markets` and `/map/markets/find` links open it.

The Macro tab (`/macro`) covers four pages, listed down the left side on computers and in a row that
scrolls sideways on phones: The big picture (`/macro`), Fed rates (`/macro/fed-rates`), Leaderboard
(`/macro/leaderboard`) and Activity (`/macro/activity`). The list is `MACRO_PAGES` in
`src/lib/macro/macro.js`. The numbers, people and activity are samples kept in
`src/lib/macro/sample.js`, and every page says so, because the API has none of this yet. The Fed
meeting dates are real (`src/lib/news/fed.js`). A member's Yes or No answers stay in their own
browser. The pages are left out of the search engine sitemap (`src/lib/sitemap.js`) until the numbers
are real.

## Deal pipeline steps

The pipeline has five stages: Watchlist, Analyze, Offer, Escrow and Post closing. Every stage
after Watchlist has steps (`src/lib/vault/steps.js`), and each step has buttons for the help the site
offers: calculators filled in with the deal's numbers, Manager reviews, What did you pay?, Ask
David, The One Brokerage and Coast to Coast Getaways (marked as David Greene companies).

- `/deals` is the overview: five stage tiles (Watchlist, Analyze, Offer, Escrow, Post closing) with
  each stage's number, note and deal count, then a "Tell me more" button, then "Saved properties"
  (each result the member ran without saving a property, with an Add to Watchlist button).
- The Watchlist tile opens `/deals/watchlist`, laid out like My doors: Homes, Average price and
  Average rent stats, then a "Homes you're watching" table (photo, price, rent, date saved and
  Contact details; on phones only the home and its contact show). The Contact details button opens a
  pop-up with the house photo and address and the real estate agent's or owner's name, email and
  phone (email and phone are links). The member types them in and can edit them; they're saved on
  the device with the deal for now.
- The contact pop-up has Set reminder (when, and what to do; it starts at tomorrow 9 AM and "Follow
  up with" the contact). Reminders live in `src/lib/vault/reminders.svelte.js` on the device and
  show on the member's profile ("Your reminders", above the work windows), at the top of the home
  feed when there are any, and in the home's pop-up. When one comes due the site shows an in-app
  alert, adds it to Activity, puts a dot on the header bell (which opens the profile's reminders)
  and, if the member allowed it, sends a browser notification. Each has a Done button. It has Back to your deal funnel and Add a property buttons, and Saved properties
  (calculator results not yet on the Watchlist) underneath.
- "Tell me more" opens `/deals/steps`, "Your deal pipeline": a full page with a card per stage after
  Watchlist, left to right, each listing its steps (a sideways scroll on phones). Clicking a step
  pops up what happens in it (`STEP_ABOUT` in `src/lib/vault/steps.js`), its tip, its tools and an
  Open stage button. A "Back to your deal funnel" button sits on top, and a "Ready to start?" box
  with a Start my pipeline button sits at the bottom.
- A board card shows the street, city and strategy, what the deal pays, and its next step. Clicking
  it opens that deal, `/deals/<id>`, as a full-height sheet over the board. The bar across the top
  shows the five stages with how many of that deal's steps are done; X goes back to the board.
  Under the step track every step of that stage has its own numbered card: what happens, what to do,
  this deal's own figures and details (missing ones say so), its tools and a Mark step done button.
  The step to do now has the blue outline. Clicking a step in the track scrolls to its card.
  Steps that need a person say who (agent, lender, contractor or property manager). The step to do
  now lists up to three of them within 100 miles of the deal; See all opens the finder over the deal
  (`src/lib/people/FindPerson.svelte`). Ask opens a question already written for that step and posts
  it in the forums, tagged with their handle. It never fills in the street address. The step then
  links to the answers. Asked questions are kept on this device only. Who helps with each step and
  what to ask is in `src/lib/vault/helpers.js`.
- "Steps" on a column opens that stage's list, `/deals/stage/<stage>` (`watch`, `analyze`, `offer`,
  `escrow` or `prep`), in the same sheet. Each deal is a row with its asking price, payoff and next
  date (the soonest reminder or dated step). Opening a row shows its steps with the day each was
  done, the next step with a Mark step done button, and See everything, which opens the deal.
- The day a step was done is kept on this device only (`checkedAt` in `src/lib/vault/deals.js`).
- Run the numbers has one button that opens the calculator with the deal filled in. The member picks
  the strategy there (cash flow, BRRRR, house hack, flip, short-term, mid-term).
- The Analyze list ends with a "Run the numbers on another house" box. Pressing Enter opens the Cash
  flow calculator with that address filled in (`?address=…&picked=1`), ready for the numbers.
- Every Offer, Escrow and Post closing step except the last one has "Add the details": lender and
  approved amount, agent contact, offer price, date and status, inspection date and credit, appraised
  value, clear-to-close date, insurer and premium, closing date, rehab cost, asking rent and listing
  link, lease rent and start date. Saving ticks the step (an offer only when its status is Accepted,
  which also moves the deal to Escrow) and shows a one-line summary on the deal, linking to the
  letter, report, listing or agent.
- The cash flow result's Save button is "Add to deal funnel": it names the deal and puts it on the
  Watchlist, then becomes "See your deal card", which opens that deal. Every step-by-step calculator shows an "Add to
  deal funnel" box under its result. Neither shows for a calculator opened from a deal already in the
  funnel.
- On the rehab estimator, a deal in Analyze that isn't posted yet gets "Would you like other investors
  to check your price, numbers and rehab estimate?" Yes ticks Estimate rehab and opens Review my deal
  with the deal attached.
- Switching calculator tabs no longer opens a result pop-up. "Maximize" under the result opens one
  list of this deal in every calculator (result, cash-on-cash or ROI); it's a RealTalk Plus feature,
  open to everyone while BETA is on. "Best way to rent it" is free for 3 deals per browser, then
  needs RealTalk Plus. The breakdown starts with the monthly income total, with each unit’s rent added up when unit rents are entered, then one bar for debt service, other expenses and cash flow. When cash flow is negative, the end of the bar is a striped red "Money lost" section showing the monthly shortfall. "What you could do" is now "Ways to improve", with an "Add to deal funnel" box just above it.
- Cash flow results show the cash-on-cash return under the monthly figure on every tab, and the Flip
  tab shows ROI (profit on the cash put in). The breakdown shows the Income total and one bar for Debt
  service, Other expenses and Cash flow (or Money lost when negative), with the key on one line.
- A calculator opened from a deal's current step shows a bar at the bottom with the deal, its stage and
  step number, and a "Done, next: <step>" button. It ticks the step and opens the next step's tool
  (the rehab estimator, or Review my deal with the deal attached), or the stage's page when the next
  step has no tool.
- The Run the numbers calculators carry the deal's id (`?deal=`). For a deal still in Analyze, a
  result that works asks whether to move on to estimating the rehab: the cash flow calculator and
  every tab beside it (BRRRR, Flip, House hack, Short-term, Mid-term, Section 8, DSCR), plus Small
  multifamily, Commercial and Rental strategy when they show a positive cash flow. Yes ticks Run the
  numbers and opens the rehab estimator for that house. When a stage's steps are done, the card offers "Move to" the
  next stage. Watchlist cards offer "Start analyzing".
- Escrow starts with Inspection and ends with Final walkthrough and closing, which moves the deal
  to Post closing: Repairs/rehab completed, Advertised for rent, Tenant signed and Entered into
  your vault.
- Post closing cards have "Add to vault", and the last step has "Add it to your vault". Either
  one adds the property to My doors with its numbers filled in, and the deal leaves the board.
- The deal page shows the five stages as tiles across the top. Tapping one opens it below, with its steps left to right. Each step has a Mark done button that moves to the next step, and when a stage's last step is done, its tile fills in and the deal moves to the next stage. Members can add their own steps to any stage.
- The four Analyze steps show an icon after their names (calculator, wrench, chat, envelope).
- Analyze ends with Drop the deal in the forums, which starts a Review my deal post. The post shows the property card (photo, price, beds, baths, square feet, city and state, rent, costs and cash flow) with the cash flow receipt under it. It ends with an Offer checkbox (its pop-up reads "Let’s get ready to write an offer!"). Ticking it moves the deal to Offer.
- Posting ticks Drop the deal in the forums. That step then shows the property's photo and address,
  linking to its post: on the deal page for that deal, and on the board's Analyze section for every
  posted deal, with a count of how many are posted.
- After posting, the member sees a Feedback process complete button under their post and on their profile. It ticks the Offer step (its pop-up reads "Let’s get ready to write an offer!") and moves the deal to Offer.
- The profile shows What you're working on: the watchlist, deals in the forums, comments on their posts, deals in Offer, Escrow and Post closing, and upcoming webinars.

## Events

The Events tab (`/events`) replaced Connect. Old `/connect` links redirect to it, and its members-by-city
search moved to People, under Near you (`/people?near=me`).

- Events are still forum posts that start with `Meetup:` (`src/lib/connect/meetups.js`). A property tour or
  coffee adds a `Type:` line; a post without one is a meetup.
- The page shows a timeline by day, filters with counts, Cards and List views, a calendar and a map of the
  cities. The filtering lives in `src/lib/connect/events.js`.
- "Going" is a like on the post, so the API gives a count but not names. A card shows only the member's own
  avatar beside it.
- Posts carry no event photo, so a card shows the city's photo, credited in the event pop-up. A city without
  one shows an icon.
- Past reaches back only as far as the latest 100 forum posts the page loads.
