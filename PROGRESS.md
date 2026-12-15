# Progress

## 2026-12-15: rehab "Create a bid" and podcasts in site search

- Done: the rehab results now have a "Create a bid" button. It opens a bid with scope lines (materials, labor, total), subtotal, contingency (starts at 10%, editable), total, address and date. It can print or save as a PDF, copy as text, and save to a matching saved deal.
- Done: site search now finds podcast episodes (new Podcasts filter chip). Each result opens the episode page.
- Files: src/lib/calculators/rehabBid.js (new), src/routes/analyze/RehabBid.svelte (new), tests/unit/rehab-bid.test.js (new), src/routes/analyze/[calculator]/+page.svelte, src/lib/calculators/savedProperties.js (new `bid` field and setSavedBid), src/lib/SiteSearch.svelte, SearchOverlay.svelte in systems/design/components and its synced copy in src/lib/components.
- Checks: `node --test tests/unit/rehab-bid.test.js tests/unit/deals.test.js` passed 14 of 14. `pnpm lint` passed. The three changed Svelte files compile. A sample rehab run matched the calculator's own total at labor 100.
- Not checked: the screens in a browser, the real print preview, and a live podcast search. The sandbox had no running app.
- Differs from plan: the bid opens in place under the results instead of in a pop-up, so printing is clean. The labor index is applied to national-average line items so it is never counted twice.
- Parked: reload a saved bid when a deal is reopened; show saved bids on the deals board.
- Next: owner reviews both features in the browser, then the parent commits.
