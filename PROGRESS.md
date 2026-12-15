# Progress

## 2026-12-15: places graph, review fixes (five items)

- Done: (1) resolve.js matcher no longer uses look-behind (old iOS 15 Safari throws on it); new tests cover start of text, after punctuation, letter or digit before the word, and that the source has no look-behind. (2) The market page lost the "Around here" block (3 stories and Explore chips); "Other markets" city tags now sit in the side column. latestStories and its test removed; neighbours.js kept (test file renamed neighbours.test.js). (3) News article page uses placeOfContent for its markets list; a test shows it finds the same markets as mentionsMarket. (4) placeLinks gives ?market=CODE only to covered places; /topics/[topic] heading and tab title read "Local · Austin" when filtered. (5) places.test.js failure message says a sixth covered code is added in apps/server first.
- Files: src/lib/places/resolve.js, links.js; src/lib/market/feed.js; src/routes/markets/[code]/+page.svelte, news/[slug]/+page.svelte, topics/[topic]/+page.svelte; tests places-resolve, places, places-links, neighbours, related, related-links.
- Check: unit tests 260 total, 257 pass, 3 fail (same portfolio files). Build, prettier, eslint and design check pass. PHX at 1440 (page width 1430, no sideways scroll, side column shows "Other markets": LAS, AUS, DFW, IND) and 390 (width 390, no sideways scroll); stubbed API only.
- Differs: the side column is hidden under 768px by the page's existing style, so phones do not see "Other markets" or "Keep going".
- Parked: show the other-markets tags on phones if the owner wants them there.

## 2026-12-15: places graph, Phase 1 step 5 (one-source guard)

- Done: a unit test that scans every .js and .svelte file under src/lib and src/routes (skipping src/lib/places, .e2e.js and .test.js files) and fails when one array or object holds three or more of PHX, AUS, DFW, IND, LAS as items or keys. Member reads like cities.PHX.ink, call arguments and `market: 'PHX'` values are not counted. A baseline file lists the four files that offend today; the test fails on a new offender and on a baseline file that has stopped offending, so the list only shrinks.
- Files: tests/unit/one-market-list.test.js, tests/unit/one-market-list-baseline.json (new).
- Baseline: src/lib/components/PortfolioCity/scenery.js, src/lib/components/Tag/cities.js, src/lib/market/landmarks.js, src/routes/start/+page.svelte. The step 1 report missed scenery.js and Tag/cities.js.
- Check: the new test passes (5 of 5). With a throwaway src/lib file holding a duplicate list it failed naming that file; after deleting it, it passed. `node --test tests/unit/*.test.js` gave 245 pass, 3 fail (the same portfolio files). `pnpm build` passed on the second run (the first two clashed with another chat's build). Prettier and eslint pass.
- Differs from plan: landmarks.js left in the baseline. The registry has no landmark field, and the file maps over 100 codes to landmark names, so moving only the five would split one table in two.
- Parked: give each registry place a landmark and scenery, then drop landmarks.js, scenery.js and Tag/cities.js from the baseline; start page notes could move into the registry.
- Next: step 6, senior-engineer review.

## 2026-12-15: places graph, Phase 1 step 4 (storefront template)

- Done: /markets/[code] now opens with an "Around here" section in the main column: that market's 3 newest stories (StoryRow), "Explore" chips (map, calculators, local news, your deals) from relatedLinks, and "Nearby markets" city tags in distance order from the registry. A part with no data (no stories) is not shown. Every section the page had is kept, including the side column (hidden on phones, so the new chips are the phone route).
- Files: src/routes/markets/[code]/+page.svelte; src/lib/places/neighbours.js and tests/unit/around-here.test.js (new); src/lib/market/feed.js (latestStories).
- Check: `node --test tests/unit/*.test.js` gave 240 pass, 3 fail (same portfolio files). `pnpm build` passed. `pnpm lint` stops at the design check on SearchOverlay.svelte font weights (another chat's edit); Prettier and eslint pass on my files. Preview with made-up stories at 1440 and 390, light and dark, PHX and AUS: no sideways scroll, section left edge equals main column edge (347 and 16).
- Differs from plan: no new component needed. The stories sit in a stack, not a card row, so equal card height does not apply.
- Parked: the side column chips and the Activity feed repeat some of the new section; trim once the owner sees it.
- Next: step 5, one-source guard.

## 2026-12-15: places graph, Phase 1 step 3 (generated links)

- Done: new src/lib/places/links.js with placeLinks(place) (storefront, map, local news, calculators) and the shared link constants. lib/related.js now builds its market and article links from it; export name, signature and all non-market output are unchanged. The market page's "Local news" link now ends in ?market=CODE.
- /topics/[topic] could not filter by market before. Now +page.js reads ?market=, accepts only the five covered markets (codes or aliases), and FeedPage filters that topic's stories with mentionsMarket. An unknown or missing market shows the page as today. No new UI.
- Files: src/lib/places/links.js, tests/unit/places-links.test.js, tests/unit/topics-market-filter.test.js (new); src/lib/related.js, src/lib/market/feed.js (coveredMarketFor, storiesInMarket), src/lib/home/FeedPage.svelte, src/routes/topics/[topic]/+page.js and +page.svelte; tests/unit/related-links.test.js and tests/unit/related.test.js (only the market Local news href).
- Check: `node --test tests/unit/*.test.js` gave 225 pass, 3 fail (the same three portfolio files, not mine). `pnpm build` passed. `pnpm lint` fails only on Prettier in src/lib/world (geo, meshes, scene, tiles; not mine); design check passed.
- Not checked: /topics/local?market=AUS in a browser, because the local API is tied to production.
- Parked: news and deals pages still pass hand-picked markets in; storefront template is step 4.
- Next: step 4, storefront template.

## 2026-12-15: places graph, Phase 1 step 2 (resolve functions)

- Done: new src/lib/places/resolve.js with placesIn(text) (whole-word, any case, the five markets only), placeOfContent(item) (market or code field first, else headline, dek, topic or title) and mentionsWholeWord. mentionsMarket in src/lib/market/feed.js now uses the whole-word matcher, so "renovation" no longer counts as Reno.
- Files: src/lib/places/resolve.js and tests/unit/places-resolve.test.js (new); src/lib/market/feed.js and tests/unit/market-mentions.test.js (the Reno and Mobile tests now assert the correct result).
- Check: `node --test tests/unit/*.test.js` gave 218 pass, 3 fail (the same three portfolio files, not mine). `pnpm build` passed. `pnpm lint` fails only on formatting of src/lib/world/geo.js and tiles.js (another chat's files); design check passed.
- Differs from plan: whole-word matching alone still matches "Mobile home" (Mobile is a whole word there), so resolve.js ignores "Mobile" when followed by home, homes, app or apps. findMarket and marketForCityId are unchanged: they return the decorated allMarkets objects and use prefix matching and a state check, so a swap to placeFor would change results the step-0 tests pin.
- Parked: tag stories with places at write time (Phase 2).
- Next: step 3, generated links in lib/related.js.

## 2026-12-15: places graph, Phase 1 step 1 (registry)

- Done: one place registry, src/lib/places/places.js, with 145 places (the five markets plus the 140 other metros): id, code, name, short label, city, state, country, center, time zone, aliases, parent, tier, mentions, photo, icon. DAL is an alias of DFW. Ids come from markets.json; the 29 places it does not list (25 Canadian, plus ILG, EWR, TIW) use their lowercase code as the id, and NYC uses new-york-ny.
- Files: src/lib/places/places.js and tests/unit/places.test.js (new); src/lib/market/markets.js, metros.js, src/lib/landlord/data.js, src/lib/squad/squad.js and src/routes/start/+page.svelte now read from it. Same export names and behaviour. Comments removed from the two files I rewrote most.
- Check: `node --test tests/unit/*.test.js` gave 205 pass, 3 fail (portfolio-cards, portfolio-city, portfolio-holdings, not mine). Step-0 tests pass unchanged. `pnpm lint` passed. `pnpm build` passed.
- Differs from plan: added a small placeFor(key) lookup so the registry tests can resolve ids, codes and aliases; step 2 builds on it. Added `city` (Dallas, Indianapolis, Las Vegas) so the start page keeps its "Dallas, TX" labels.
- Parked: landmarks.js still keys landmarks by code; the per-market notes on the start page stay local copy.
- Next: step 2, resolve and tag functions.

## 2026-12-15: rehab "Create a bid" and podcasts in site search

- Done: the rehab results now have a "Create a bid" button. It opens a bid with scope lines (materials, labor, total), subtotal, contingency (starts at 10%, editable), total, address and date. It can print or save as a PDF, copy as text, and save to a matching saved deal.
- Done: site search now finds podcast episodes (new Podcasts filter chip). Each result opens the episode page.
- Files: src/lib/calculators/rehabBid.js (new), src/routes/analyze/RehabBid.svelte (new), tests/unit/rehab-bid.test.js (new), src/routes/analyze/[calculator]/+page.svelte, src/lib/calculators/savedProperties.js (new `bid` field and setSavedBid), src/lib/SiteSearch.svelte, SearchOverlay.svelte in systems/design/components and its synced copy in src/lib/components.
- Checks: `node --test tests/unit/rehab-bid.test.js tests/unit/deals.test.js` passed 14 of 14. `pnpm lint` passed. The three changed Svelte files compile. A sample rehab run matched the calculator's own total at labor 100.
- Not checked: the screens in a browser, the real print preview, and a live podcast search. The sandbox had no running app.
- Differs from plan: the bid opens in place under the results instead of in a pop-up, so printing is clean. The labor index is applied to national-average line items so it is never counted twice.
- Parked: reload a saved bid when a deal is reopened; show saved bids on the deals board.
- Next: owner reviews both features in the browser, then the parent commits.
