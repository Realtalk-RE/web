# Server work to finish the Master Spec features

The website side of these features is built in this repo (branch `david/edits`, December 2026). Each one needs a server change in Jason's `apps/server` before it can go live. The server code wasn't available when this was written, so this file is the hand-off.

**How to finish a feature:**

1. Build its endpoints below.
2. Turn its flag on in `src/lib/features.js`.
3. Run the checks at the end of its section.

Features with no flag already work in the browser today and gain account sync from the server.

Source of the requirements: the Claude Doc "Real Talk Real Estate — App Build Plan", Master Spec tab, plus its "Community platform v2" and "GreeneHouse setup" tabs.

| Feature                               | Flag                       | Website files waiting on it                                                                                                   |
| ------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Reports and moderation                | `reports`                  | `src/lib/forums/ReportButton.svelte`, `report()` in `src/lib/forums/api.js`                                                   |
| Notifications                         | `notifications`            | `src/routes/me/notifications/*`, `listNotifications()` in `src/lib/forums/api.js`, `src/routes/analyze/ReviewDeal.svelte`     |
| Daily rates                           | `rates`                    | `src/lib/rates/*`, `src/routes/rates/*`, `src/routes/analyze/TodaysRate.svelte`                                               |
| Behind the Shine signup               | `textletter`               | `src/routes/behind-the-shine/+page.svelte`                                                                                    |
| Forum channels                        | `channels` (not wired yet) | `src/lib/components/CategoryTabs`, `src/lib/calculators/reviewDeal.js`                                                        |
| Deal Funnel (sync)                    | none, works in browser     | `src/lib/vault/deals.js`                                                                                                      |
| Learn › Markets research              | none, shows “coming soon”  | `src/lib/learn/markets/*`, `src/routes/learn/markets/*`                                                                       |
| Welcome answers (sync)                | none, works in browser     | `src/lib/member.js`, `src/routes/welcome/+page.svelte`                                                                        |
| Terms acceptance and account deletion | none                       | `src/lib/auth.js`, `src/routes/me/settings/[section]/+page.svelte`                                                            |
| My doors private details              | `doorDetails`              | `src/lib/doors/*`, `src/lib/portfolio/api.js`                                                                                 |
| Optimize my portfolio                 | `optimize`                 | `src/lib/optimize/*`, `src/lib/server/optimize/*`, `src/routes/portfolio/optimize/*`                                          |
| Talk to a professional                | `consult`                  | `src/routes/portfolio/consult/*`                                                                                              |
| Home Feed                             | none, works in browser     | `src/lib/home/Feed.svelte`, `src/lib/home/feed.js`                                                                            |
| Your Market (sync)                    | done, needs deploy         | `src/lib/market/YourMarket.svelte`, `src/lib/market/CityRent.svelte`, `src/lib/market/CityPicker.svelte`, `src/lib/member.js` |

---

## 1. Terms acceptance and account deletion

**Now:**

- Sign-in requires an "I'm 18 or older and agree to the Terms and Privacy Policy" checkbox.
- On sign-up, `unsafeMetadata.termsAcceptedAt` (ISO time) is saved on the Clerk user, for both codes and Google.
- Settings has "Delete my account", which calls Clerk's `user.delete()`.

**Server:**

- On Clerk's `user.created` webhook, copy `termsAcceptedAt` to the member record along with the terms version. Use `LEGAL_UPDATED` from `src/lib/legal.js`, currently "December 3, 2026".
- On Clerk's `user.deleted` webhook, delete the member's profile, portfolio, deals, votes, reports filed and notification settings. For posts and replies, either delete them or show them as "Deleted member"; choose one and state it in the privacy policy. The privacy policy already promises this deletion ("How long we keep it").

**Check:** delete a test account. Its profile 404s and its doors are gone.

## 2. Reports and moderation

**Website:** a "Report" link under every post and reply on the thread page, and "Report profile" on other members' profiles. It opens a reason picker with an optional note.

**Endpoints:**

- `POST /api/v1/reports`, signed in.
  - Body: `{ target_kind: 'post' | 'reply' | 'profile', target_id: string, reason: 'pitch' | 'spam' | 'harassment' | 'privacy' | 'other', note: string (≤ 500) }`.
  - For a profile, `target_id` is the handle.
  - Returns 201 `{}`. A repeat report of the same target by the same member returns 200 and doesn't add a duplicate.
  - Rate limit: 20 a day per member.
  - Errors come back as `{ error: "message" }` (the website shows the message).
- Moderator queue (staff only, checked the same way as `ARTICLE_REVIEWERS` for `/review`):
  - `GET /api/v1/admin/reports?status=open|done` lists reports grouped by target, with the target's text and the reporters' reasons.
  - `POST /api/v1/admin/reports/{id}/action` with `{ action: 'dismiss' | 'remove' | 'restore' | 'warn' | 'ban' | 'pin' | 'unpin', note }`.
- **New-account link hold** (from the Master Spec's "No spam" rules):
  - A post or reply with a link from an account under 7 days old, or with fewer than 5 posts, is saved as `pending_review`, and the author sees "Your post is waiting for a quick check."
  - So is any text matching pitch patterns: Telegram, WhatsApp, "DM me", "text me at", phone numbers, "my course".
  - `GET /posts` hides pending posts from everyone but their author.

**Website still to build after the endpoints:** `/admin/moderation`, a page like `/review` with the queue and action buttons.

**Turn on:** `reports: true`.

## 3. Notifications

**Website:**

- `/me/notifications` lists alerts and marks them read.
- "Review my deal" says replies show up in your notifications once this is on.

**Endpoints:**

- `GET /api/v1/me/notifications?limit=50` returns `{ notifications: [{ id, kind, actor_handle, actor_avatar_url, text, href, read, created_at }] }`, newest first.
  - `kind`: `reply` | `thread_reply` | `mention` | `verdict` | `report_resolved`.
  - `text` is the sentence after the handle, e.g. "replied to your deal".
  - `href` is where tapping goes, e.g. `/forums/{post_id}`.
- `POST /api/v1/me/notifications/read` marks all read.
- `GET /api/v1/me/notifications/unread_count` returns `{ count }`, for the bell.

**Create alerts when:**

- someone replies to your post (`reply`)
- someone replies in a thread you replied in (`thread_reply`, at most one alert per thread per hour)
- someone mentions your @handle (`mention`)
- your deal post reaches 10, 25 or 50 Buy/Pass/Counter votes (`verdict`)
- a report you filed is acted on (`report_resolved`)

**Preferences:** add `reply_alerts` (default on) to `/api/v1/me/notification-preferences`, then add the toggle next to "Article emails" in `src/routes/me/settings/[section]/+page.svelte`.

**Email:** follows the Master Spec's two-touch rule. Opted-in reply emails go out as a daily digest at most.

**Turn on:** `notifications: true`, then add the bell (see Design system).

## 4. Welcome answers

**Done.** `GET` and `PUT /api/v1/me/member` keep `role`, `strategies` and `market_ids` (chosen cities) in their own private table, `app.member_answers`, so they never show on the public profile. Web keeps the browser copy as a cache. `src/lib/memberApi.js` pulls the server answers after sign-in, sends browser answers up once if the server has none, and the welcome page pushes on save.

**Still to do:** pros (agent, lender, contractor, manager) get the "pro disclosure" label on their profile and posts, per Our promise. That needs the role on the public profile, which is a separate decision from the private answers.

**About me on the profile (December 31, 2026).** Members fill in About me, properties owned, asset classes, interests and profession on `/me/profile`. The answers sit in the browser (`rt-about`, `src/lib/profile/about.js`), so only the member sees them until the server does this:

- `PUT /api/v1/me/profile` accepts `about: { text, owned, assets, interests, profession }`, and `/me/profile` and `/profiles/{handle}` return it. `text` is 600 characters at most, `owned` is a whole number or null, and the ids are the ones in `about.js`. `profession` is `none`, `agent`, `lender`, `insurance` or `manager`.
- Refuse `about` with no `profession`. The badge and label on `/profile/{handle}` appear as soon as the server returns it.
- Send `about` from `saveAbout` once the server stores it, and add the badge to posts and replies.
- `GET /members/recent` (section 13) puts the newest members first in Members near you on the dashboard. Returning `location` from `GET /people` too would save a profile lookup for each person there.

## 5. Deal Funnel and My Vault

**Website:**

- `/deals` (Deal pipeline, the first Deal funnel tab) has four stages: `watch` → `analyze` → `offer` → `escrow`. Saved properties (always) and tracked calculator results move through them. A deal that closes gets stage `vault` and leaves the board for My doors. Pass deletes the deal: a property is removed from the saved list, and a calculator result stays hidden.
- Analyze, Offer and Escrow each have steps, kept per deal in `checks` (the step list and help links live in `src/lib/vault/steps.js`):
  - analyze: `numbers`, `repairs`, `prices`, `manager`, `second-opinion`
  - offer: `preapproval`, `agent`, `offer`
  - escrow: `inspection`, `appraisal`, `loan`, `insurance`, `walkthrough`
- Members can add their own steps to any of the three stages (`subs`, each with a `stage`).
- "Closed: add to My doors" (on an Escrow card, or on the last Escrow step) sets the stage to `vault` and opens `/portfolio` with the add form filled in from the deal.
- Older browser data used `analyzed`, `pursuing`, `contract` and `closed`. `deals.js` maps them to the new steps on read; the server import should do the same. Deals marked `passed` are deleted when the board opens.
- Signed-in members' deals sync to the server (built, not yet deployed). Guests stay on the device and upload on first sign-in:
  - `rt_vault_deals` and `rt_analyze_properties` still render the pages; `src/lib/vault/DealsSync.svelte` pulls and pushes them
  - `src/lib/vault/sync.js` holds the merge rule: the newer `updated_at` per deal wins; a deal only this device has is uploaded; a deal the server no longer has, that this device synced before, is removed here
  - `src/lib/vault/api.js` calls the endpoints; `deals.js` exports and imports one deal as a document
- `src/lib/vault/deals.js` is the only file that touches storage. Its function names and shapes are the contract to keep.

**Endpoints (signed in, `crates/deals`, migration `00041_deals.sql`):**

- `GET /api/v1/deals` returns `{ deals: [Deal] }` (at most 200).
- `PUT /api/v1/deals/{key}` saves one whole deal and replaces its sub-issues and resources. An older `updated_at` than the stored one returns 409 with `{ error, deal }` holding the stored copy. A 201st deal returns 422.
- `DELETE /api/v1/deals/{key}` returns 204.
- Deal shape: `{ key, kind: 'property' | 'result', stage: 'watch' | 'analyze' | 'offer' | 'escrow' | 'vault', title, sub, value, numbers, snapshot, checks: { [step]: bool }, notes, subs: [{ ref, stage: 'offer' | 'escrow', title, done }], links: [{ ref, label, href }], updated_at, created_at }`.
- `key` is the client id, such as `property:12 elm st phoenix az 85001`. `snapshot` holds what a new device needs to rebuild the saved property or calculator result.
- Limits: 200 deals, 100 sub-issues, 50 resources, notes 10,000 characters, `numbers` and `snapshot` 8 KiB each, links http, https or mailto only.
- The title may be a street address. It is private to the owner and never returned on public endpoints.
- Still to do: the board's `post_id` link to forum posts and the `stage_history` list.

**Forum link:**

- When a member posts a deal from a calculator, store `deal_id` on the post.
- `GET /posts` and `GET /posts/{id}` return `deal_stage`, which the website shows as a tag ("In escrow") on the post.
- Moving the deal's stage updates the post. The stage tag needs a slot in `PostCard`; see Design system.

**Checklist leads:**

- Today the Offer checklist's pre-approval and agent steps, and the Escrow checklist's loan step, open an email to Intake@TheOneBrokerage.com and info@davidgreene24.com.
- Replace them with `POST /api/v1/leads` taking `{ kind: 'preapproval' | 'agent', deal_id, name, phone, email, best_time }`. It sends the One Brokerage lead into Jungo with the deal's numbers, logs consent, and returns `{ ok }`.
- Then change `src/lib/vault/steps.js` (the Offer and Escrow sub-issues on the deal page) to a short form instead of `mailto:`.

## 6. Daily One Brokerage rates

**Website:**

- `src/lib/rates/rates.js` reads `GET /api/v1/rates` and shows:
  - a "Today's rates" band on the home feed
  - `/rates`
  - a "Today's One Brokerage rate" box in every calculator with a rate step, which fills an empty rate box once and offers "Use today's rate"
- Rates older than 3 days are treated as missing.
- Learn › Markets uses the `investment` rate for every cash-flow number (the typical rental, the share of neighborhoods that cash flow, and the rental and BRRRR scores). `rateNow()` in `src/lib/server/research/serve.js` checks it once an hour and falls back to 7% (David, December 4, 2026) when it's missing or stale. Market pages name the rate's source and date.
- The calculator-to-rate mapping is `rateTypeFor()`: house hack and home cost use primary residence, flip and rehab use fix and flip, everything else uses DSCR.

**Endpoints:**

- `GET /api/v1/rates`, public, cache 5 minutes. Returns `{ as_of: ISO date-time, rates: [{ type, rate, points, apr, change }], history: [{ date, type, rate }] }`.
  - `type` is one of `dscr`, `flip`, `primary`, `investment`, `heloc`.
  - `change` is today minus the previous business day's rate.
  - `apr` only for `primary` and `heloc`, pending compliance.
  - `history` keeps every day, never overwritten, newest first. It's for the rates page chart.
- `PUT /api/v1/staff/rates`, One Brokerage staff only, body `{ date, rates: [{ type, rate, points, apr }] }`. Entered once each business morning.

**Website still to build after the endpoints:**

- a staff entry screen at `/staff/rates` (five rows, saves with the PUT)
- the history chart on `/rates`

**Turn on:** `rates: true`.

## 7. Behind the Shine textletter

**Now (David, December 11, 2026):** `/behind-the-shine` takes an email and mobile number and posts to `/behind-the-shine/subscribe` in the web app, which saves both to Kit (phone in the `phone_number` field), adds the person to the Kit form "Behind the Shine – Textletter" and tags them "BehindTheShine Newsletter", "SMS – Behind the Shine opt-in", "Newsletter – Seeing Greene" and "Source – Website/Podcast". Needs `KIT_API_KEY` (Kit v4 API key) on the web service. The API endpoint below can replace it later.

**Website:** `/behind-the-shine` with the mobile number signup and a consent checkbox. It posts to the endpoint below.

**Endpoint:** `POST /api/v1/textletter/subscribe`, public, taking `{ phone, consent: true, source }`.

- Validate and normalize the number (E.164).
- Store a consent record: number, time, IP, user agent, the exact consent wording and its version.
- Send the welcome text through the text provider (to be chosen; the spec mentions a separate One Brokerage textletter too).
- Return `{ ok: true }`. Rate limit by IP.
- STOP and HELP are handled by the provider and must mark the record.

**Also:**

- the archive of past issues (`GET /api/v1/textletter/issues`) for the page's "Browse past issues"
- the carrier registration of the texting number (blocks phone codes too)

**Turn on:** `textletter: true`, after the lawyer approves the consent wording.

## 8. Forum channels

**Website: built.** `/forums` is a directory of topic forums under five headings, and `/forums?forum=<id>` is one forum. The list lives in `src/lib/forums/channels.js`:

- Getting started: `general`, `financing`, `ask-seeing-greene`
- Strategies: `house-hacking`, `brrrr`, `long-distance`, `short-and-mid-term-rentals`, `multifamily-and-commercial`, `flips-and-fixers`, `land-and-new-builds`
- Running rentals: `tenants-and-leases`, `property-management`, `contractor-bids`
- Money and legal: `taxes`, `legal-and-insurance`
- Deals: `analyze-my-deal`, `just-closed`, `partners-wanted`

The seed file `docs/seed/forum-seed-threads.json` already uses these ids. Until the server filters by forum, the page loads the latest 100 posts and sorts them into forums itself. Old posts show under the matching forum: a post with a calculation goes to `analyze-my-deal`, `fixers` to `flips-and-fixers`, `land` to `land-and-new-builds`, `multifamily` to `multifamily-and-commercial`, `short-term` to `short-and-mid-term-rentals` and `single-family` to `general`.

For now, new posts from the forums page still send an old category, from `serverCategory` in `channels.js`. Forums with an old match keep their posts (for example `flips-and-fixers` sends `fixers`). Posts written in any other forum, such as `taxes`, show under the property type the writer picked, or under `general`, until the server accepts forum ids. Once it does, send `category` as the forum id and `property_type` as the picked type, and delete `serverCategory`.

**Server:**

- accept the forum ids above as `category`, and `property_type`, on `POST /posts`
- filter `GET /posts?category=&property_type=`, and return post counts and the latest post time per forum
- migrate existing posts with the mapping above, keeping the old category as `property_type`

**Website after:**

- `FORUM_FOR` in `src/lib/calculators/reviewDeal.js` sends calculator posts to `analyze-my-deal`
- a forum name on each post card in "Latest in every forum" (needs a slot on the design system's `PostCard`)
- forum icons for `CategoryTabs` (design system), if the forums get icons

## 9. Greene Room (Spaces)

`src/lib/spaces/data.js` is mocked. The spec's live room ("The Greene Room") needs real room endpoints: list rooms, join, and the speaker queue. Podcasts links to `/spaces` as "The Greene Room".

## 10. Deal card link previews

"Share as image" already makes the image in the browser (`src/lib/calculators/dealCard.js`). Later, a server-made preview image for links (`/og/deal?...`) lets a shared calculator link show the card in texts and social posts.

---

## 11. Learn › Markets research

**Phase 1 is live in this repo (December 4, 2026).** The web service answers
`/api/v1/research/*` itself (`src/lib/server/research/serve.js`, hooked in `src/hooks.server.js`
before the proxy) from `src/lib/server/research/markets.json`. That file is built from free Census
files by `pnpm research:build` (`scripts/research/build.mjs`): all 925 metro and micro areas with
tiers, parents, population, growth, migration, income, rent and home value, renters, vacancy,
apartments, home age and 12 months of building permits. Re-run it when Census publishes new
numbers (permits monthly, the rest yearly) and commit the new file.

**Needed on the live web service:** `CLERK_SECRET_KEY` must be set, because the research
endpoints check the member's sign-in themselves. Without it every member gets "Sign in to research
markets" (401). The free-use limit is enforced through `POST /api/v1/meter` with
`kind: 'market'`; until apps/server accepts that kind, members are let through.

**Phase 2 (also live):** unemployment and the biggest industries (Census survey), asking-rent
and home-value trends (Zillow, matched by metro name; 868 of 925 markets), homes for sale, days
on market and price cuts (Realtor.com, by CBSA code; all 925), and 18,494 zip-code
neighborhoods (`hoods.json`, Census 5-year survey by zip, each zip placed in the market of the
county holding most of its land and named for the nearest town). Zillow's and Realtor.com's terms
of use still need a check before launch.

**Free but blocked from an automated download:**

- **BLS (job growth, monthly unemployment):** live since December 4, 2026. The build reads
  `BLS_API_KEY` from `.env` (registered to Real Talk Real Estate at
  https://data.bls.gov/registrationEngine/). Unemployment comes from LAUS for all metro and micro
  areas; job growth from CES total nonfarm jobs for metros (386 of 387; BLS doesn't list Weirton,
  WV under West Virginia). BLS says keys must be renewed at least once a year, so re-register
  before December 2027. Without a key, the build skips BLS and falls back to the Census survey's
  yearly unemployment. A production rebuild needs the same key in that environment.
- **FEMA National Risk Index (flood, wildfire, heat, hurricane):** the download page refused
  automated requests (403). Someone can download `NRI_Table_Counties.zip` by hand into
  `.cache/research/` and the script can read it from there (not written yet).
- **FBI crime:** live since December 4, 2026. `scripts/research/crime.mjs` downloads each
  agency's violent and property crime counts for the latest 12 months from the FBI Crime Data
  Explorer API (key `DATA_GOV_API_KEY` in `.env`, from https://api.data.gov/signup/), saving as it
  goes so it can resume, then adds them up by county. `build.mjs` turns that into crimes per 1,000
  residents per market, shown only where reporting agencies cover at least half the residents.
  Re-run `crime.mjs --refresh` once a year, then `pnpm research:build`. Go slowly: about
  13 requests a second got the key blocked (403/503) after ~2,900 requests, so the script sends
  about 2 a second and waits 10 minutes whenever the FBI refuses. It only downloads agencies in
  counties that belong to a market (~14,900); a full refresh takes about 4 hours.

**Later, on apps/server (optional):** take over these endpoints with the same response shape and
remove the hook.

**Build the free sources first.** Anything that needs a paid source waits; it's listed for
David's approval in `docs/paid-services.md`.

Website: `/learn/markets` (every market, by tier), `/learn/markets/{id}` (one market) and
`/learn/markets/{id}/{hood}` (one neighborhood). Code: `src/lib/learn/markets/`. With no server
data the pages say "coming soon". On a local dev server only, `sample.js` fills in made-up
numbers under a "Sample data, not real" banner; production builds never include that file.

### Endpoints

- `GET /api/v1/research/markets` →
  `{ as_of: "2026-11", sources: [{ name, url }], markets: [Market] }`
- `GET /api/v1/research/markets/{id}` → one `Market` plus `summary`, `industries`,
  `employers`, `neighborhoods: [{ id, name, metrics }]`, `sources`, `as_of`
- `GET /api/v1/research/markets/{id}/neighborhoods/{hood}` →
  `{ id, name, market: { id, name, state }, summary, metrics, sources, as_of }`

`Market` = `{ id: "phoenix-az", name: "Phoenix", state: "AZ", tier: "primary" | "secondary" | "tertiary", parent: id | null, metrics }`.
`industries` = `[{ name, share }]` (percent of jobs). `employers` = `[{ name, jobs? }]`.
`summary` is a short plain-English read; leave it out rather than send filler.

### Tiers

Use Census CBSAs (metropolitan and micropolitan statistical areas) and the latest Census
population estimates:

- **primary**: every metro of 500,000 people or more; `parent` is null. That's 111 metros
  in the July 2025 estimates, from New York (20.1 million) down to Springfield, MO (500,694).
- **secondary**: metros and micro areas of 100,000 to 500,000; `parent` is the nearest primary
- **tertiary**: metros and micro areas under 100,000; `parent` is the nearest secondary

The list must cover **every** CBSA, not a hand-picked few: 111 primaries plus roughly 280
smaller metros and about 540 micro areas below them. The local sample (`sample.js`) lists all
111 primaries by name so the pages can be checked at full size; only a few of them have sample
secondaries and tertiaries.

### Building the tree (a script, not by hand)

The whole tree comes from three free Census files, so it can be rebuilt each year in seconds:

1. **CBSA population estimates** (Census "Metropolitan and Micropolitan Statistical Areas
   Population Totals"): every CBSA's code, name and population. This sets each tier.
2. **CBSA Gazetteer file** (Census Gazetteer, "Core Based Statistical Areas"): each CBSA's
   center point (latitude and longitude).
3. **CBSA delineation file** (Census "Delineation Files"): which counties make up each CBSA, for
   joining county-level data (BLS, ACS, FEMA) to markets.

Then, for each secondary, `parent` = the closest primary by distance between center points;
for each tertiary, `parent` = the closest secondary. If the closest is more than about 200
miles away, attach it to the closest primary instead. `id` = a slug of the main city and state
(`chattanooga-tn`), and keep the CBSA code too (`cbsa: "16860"`) so yearly updates match up.
Re-run it every spring when Census publishes the new estimates.

### Metrics

Every field is optional. Send only numbers you have, and the page leaves the rest out.
Percentages are numbers like `3.2` for 3.2%.

| Field                                                                                                                                 | Meaning                                                                                       | Suggested source                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `job_growth_1y`, `unemployment_rate`                                                                                                  | Year-over-year job change; unemployment                                                       | BLS CES and LAUS                                                                           |
| `median_household_income`                                                                                                             | Median household income                                                                       | Census ACS                                                                                 |
| `top_industry_share`, `industries`                                                                                                    | Share of jobs by industry                                                                     | BLS QCEW                                                                                   |
| `employers`                                                                                                                           | Largest employers                                                                             | Local economic development offices, or a licensed source                                   |
| `population`, `population_growth_1y`, `net_migration`                                                                                 | People and migration                                                                          | Census population estimates; IRS migration data                                            |
| `median_price`, `price_growth_1y`                                                                                                     | Typical home value and its 1-year change                                                      | Zillow ZHVI                                                                                |
| `median_rent`, `rent_growth_1y`                                                                                                       | Typical rent and its 1-year change (rents up or down)                                         | Zillow ZORI                                                                                |
| `rent_forecast_1y`                                                                                                                    | Expected rent change, next 12 months (rents rising or falling)                                | Source to be chosen; no free metro-level forecast                                          |
| `price_to_rent`                                                                                                                       | `median_price ÷ (median_rent × 12)`                                                           | Worked out from the two above                                                              |
| `cap_rate`                                                                                                                            | Typical rental cap rate                                                                       | Source to be chosen                                                                        |
| `housing_starts_12m`                                                                                                                  | Homes started, last 12 months                                                                 | Census publishes starts only nationally and by region; metro starts need a licensed source |
| `permits_12m`, `permits_per_1000`                                                                                                     | Building permits issued, last 12 months                                                       | Census Building Permits Survey                                                             |
| `months_of_supply`, `days_on_market`                                                                                                  | For-sale inventory and speed                                                                  | Realtor.com research data                                                                  |
| `pending_listings`                                                                                                                    | Homes under contract in the latest month (a sales volume that counts contracts, not closings) | Realtor.com research data                                                                  |
| `rental_vacancy_rate`, `vacant_units`                                                                                                 | Rental vacancy and vacant homes                                                               | Census ACS                                                                                 |
| Rental demand fields                                                                                                                  | How fast rentals fill                                                                         | See "Rental demand" below                                                                  |
| `renter_share`                                                                                                                        | Rented vs owner-occupied homes                                                                | Census ACS (tenure)                                                                        |
| `multifamily_share`                                                                                                                   | Apartments (5+ units) vs single-family                                                        | Census ACS (units in structure)                                                            |
| `median_home_age`                                                                                                                     | Current year minus median year built (works per neighborhood)                                 | Census ACS                                                                                 |
| `landlord_laws` (`friendly` / `balanced` / `tenant`), `eviction_days`, `rent_control`, `str_rules`                                    | Landlord rules                                                                                | Kept by hand from state and city law; lawyer review                                        |
| `property_tax_rate`, `insurance_change_1y`                                                                                            | Holding costs                                                                                 | Census ACS (taxes paid ÷ value); insurance source to be chosen                             |
| `crime_per_1000`, `school_rating`                                                                                                     | Safety and schools                                                                            | FBI crime data; a licensed school rating source                                            |
| `natural_hazard_risk`, `flood_risk`, `hurricane_risk`, `wildfire_risk`, `tornado_risk`, `earthquake_risk` (`very_low` to `very_high`) | Climate risk                                                                                  | FEMA National Risk Index                                                                   |

Neighborhoods use the same fields at the neighborhood level (Census tracts or ZIPs rolled
up into named neighborhoods; boundaries from a provider to be chosen).

### Heat score

The website works out the 1–10 investor heat score itself from the metrics
(`src/lib/learn/markets/heat.js`), so it needs no endpoint. It needs at least 4 of: job growth,
population growth, rent growth, expected rent growth, price to rent, rental vacancy, time to
lease a rental, months of rentals on the market, permits per 1,000 and landlord laws. The
cut-offs and weights are a first pass to tune with David.

### Rental demand (how fast rentals fill)

The website works out a **Rental demand** pattern for every market and neighborhood
(`src/lib/learn/markets/rental.js`) and shows it as a card on the page, a line on the market
list and a row in Compare. The server only sends the raw numbers below.

| Field                                        | Meaning                                                  | Source                                       |
| -------------------------------------------- | -------------------------------------------------------- | -------------------------------------------- |
| `rental_dom`, `rental_dom_12m_ago`           | Median days a rental is listed before it's leased        | RentCast `/v1/markets` `rentalData` (by zip) |
| `rental_listings`, `rental_listings_12m_ago` | Rentals listed for rent right now                        | RentCast                                     |
| `rentals_leased_30d`                         | Rental listings taken off the market in the last 30 days | RentCast (listings removed), to confirm      |
| `asking_rent`, `asking_rent_12m_ago`         | Median asking rent on listed rentals                     | RentCast                                     |
| `renter_units`                               | Homes lived in by renters                                | Census ACS table B25003 (tenure)             |
| `vacant_for_rent`, `rented_not_occupied`     | Empty homes for rent; rented but not moved into yet      | Census ACS table B25004 (vacancy status)     |

How the website reads them:

- **Months of rentals on the market** = `rental_listings ÷ rentals_leased_30d`. Under 1 is tight;
  over 2 is soft.
- **The pattern** compares with 12 months ago, never last month, because rentals are seasonal.
  Each of these moves the score one step:
  - days to lease down 10% or more (tighter) or up 10% or more (looser)
  - rentals listed down 10% or more (tighter) or up 10% or more (looser)
  - asking rent up 1.5% or more (tighter) or down 1.5% or more (looser)
- Two or more steps tighter = **Tightening**; two or more looser = **Loosening**, or
  **Oversupply warning** when permits are 6 or more per 1,000 residents. Anything else is
  **Steady**. With fewer than two of the three numbers there's no pattern.

**Server work:**

- **Confirm RentCast's fields first** with a free developer key (50 requests): rental days on
  market, listing counts and history were read from a partial copy of their docs. Check whether
  it reports listings removed (for `rentals_leased_30d`) and whether it covers cities as well as zips.
- RentCast is by zip code. Roll zips up to neighborhoods and markets, weighting days on market and
  rent by each zip's listing count, and adding up listing counts.
- Refresh monthly. Pricing on their site (December 2026): $74/mo for 1,000 requests, $199 for
  5,000, $449 for 25,000 ($0.015 each over). All ~38,000 US zips monthly is about $640/mo; only
  zips inside the 111 major metros, or only markets members open, costs much less. Decide with David.
- Also worth asking: whether David's brokerage MLS feed can supply leased rentals with days on
  market. MLS rules limit how that data can be shown, so check the license first.
- Later: use a market's `rental_dom` as the calculators' default vacancy instead of a flat guess.

### Access during the beta

The site is in beta (`BETA` in `src/lib/beta.js`): every signed-in member gets every market
feature, free. The free / Plus / Elite split for markets, and what apps/server needs for it
(`GET /api/v1/me/membership`), is saved in `docs/plans-later.md`.

- Every `/api/v1/research/*` endpoint requires a signed-in member (401 otherwise), checked on this
  web service with `CLERK_SECRET_KEY`.
- A build with no Clerk key (local dev, tests) answers everyone; the header
  `x-preview-tier: free|plus` (or `?locked=1` / `?plus=1` on a local page) previews the plans.

### Scores

`src/lib/learn/markets/scores.js` works out three 1–10 scores from each market's numbers:

- **Cash flow:** price to rent (most weight), violent crime, property crime, rental vacancy.
- **Growth:** job growth, population growth, people moving in per 1,000, rent growth, home value
  growth.
- **Short-term rental:** only the likelihood of finding a cash-flowing short-term rental and
  regulation risk (David, December 4, 2026). No safety, no long-term rent, no seasonality. Today it
  stands in with vacation demand: vacation homes as a share of all homes (Census ACS B25004),
  lodging jobs per 1,000 residents (Census County Business Patterns, NAICS 721) and home prices.
  Real short-term rental income needs a paid source with permission to display (Airbtics or AirDNA;
  see `docs/paid-services.md`). Regulations will lower the score once the laws list exists
  (proposed: permit −0.5, caps or zones −2, owner-occupied only −4, banned → 1).
- **Safety:** violent and property crime (used by Find my market and Recommends, not shown alone).

Cut-offs and weights are a first pass to tune with David.

### Find my market and RealTalk Recommends

- `/learn/markets/find`: asks permission first, then budget, pre-approval (and amount), strategy,
  home state and city, how far they'd buy, how much safety matters and market size. Ranking is in
  `src/lib/learn/markets/quiz.js`: markets whose median home value is within 25% of the budget or
  pre-approval (the lower), 50,000+ people, in range, weighted by strategy. Results offer a
  pre-approval email to The One Brokerage and an agent referral email (`AGENT_REFERRAL_CONTACT` in
  `src/lib/companies.js`). Later: send these as leads through `POST /api/v1/leads` (section 5).
- `/map/markets/recommended` (Elite only): the list lives in `src/lib/server/research/recommended.js` with
  `approved: false` until David signs off; the live site shows "coming soon" until then.

## 12. News: which stories we pull and write

**Status: rules set by David (December 6, 2026); byline and voice guide still open.** The articles come from the server (`GET /api/v1/articles`, picked and written in `apps/server internal/articles`). On December 6 the live site's latest 30 stories, all from that day, were all credited to "RealTalk Staff", about half of them luxury listings, foreign deals, duplicates or roundups, and none about rates. These rules replace that.

### How many

**Six stories a day.** Fewer, better ones. If fewer than six pass the rules, publish fewer; never pad.

### What we pull, most important first

Every story must be something a real estate investor would care about: it changes where they'd buy, what they'd pay, how they'd finance, or how they'd run a rental.

1. **Laws changing for landlords:** eviction rules, short-term rental bans, permits and caps, rent control, zoning and ADU rules, property tax, landlord tax changes. Tag the market(s) it applies to.
2. **Markets doing better or worse than others:** prices, inventory, days on market, a city pulling ahead or falling behind. Prefer stories that compare.
3. **Rents going up or down:** national rent reports and city rent moves.
4. **Economic updates:** Fed decisions, mortgage rates, inflation, jobs reports, home sales and building numbers, insurance costs. Prefer the official release (Federal Reserve, Freddie Mac, BLS, Census, NAR, Case-Shiller).
5. **Jobs heading to (or leaving) a market:** a plant, data center, headquarters or hospital with 250+ jobs, or layoffs and closures of 250+. State WARN filings count as a source.
6. **People stories:** an investor who did well (how they bought, what it cost, what it makes), and hosting stories that went wrong, such as an Airbnb party that wrecked a house. Each must end with the lesson for an investor or host.

**A day's six should mix.** No more than two from one group, and at least one law or economic story when there is one.

**Changed by David (December 29, 2026):** only US stories that affect investors: rates, policy, rents, insurance, short-term rental rules and his main markets, plus federal laws, rules and regulations, and hot city lists. This allows ranked lists of US cities with data behind them, which the "never" list below otherwise bans. His main markets are not named yet; until he names them, a market story passes for any US metro of about one million people or more.

### What we never pull

- Luxury and celebrity listings, home-tour pieces.
- Lists and roundups ("top stories of the month", recent sales). Hot city lists with data behind them are allowed.
- Deals and markets outside the US.
- Stock and company news with no housing tie; brokerage industry gossip.
- Press releases with no numbers, opinion columns, national politics with no housing tie.
- Crime, unless it's about hosting or renting (a party house, a squatter, a rental scam).

### The bar before writing

A story is written only if all of these hold:

1. **It has something concrete:** a number (price, rent, rate, job count, percent), a law with a date, or a person's real deal.
2. **There's enough to write from:** the full article or the official release, not just a news-feed summary. Summary only → skip it.
3. **One story per event:** the same news from several outlets is written once, from the original source (the government, company or court).
4. **It's fresh:** published in the last 3 days (rates and the Fed: same day).

### Picking the six (score, highest first)

| Signal                                                     | Points       |
| ---------------------------------------------------------- | ------------ |
| Group 1 (laws) or a Fed/rates decision                     | +25          |
| Groups 2–5                                                 | +15          |
| Group 6 (people stories)                                   | +10          |
| About one of the 925 research markets (tagged with its id) | +15          |
| About a market members follow most                         | +10          |
| Official source or the original reporter                   | +10          |
| 1,000+ jobs, or a law that's passed (not just proposed)    | +10          |
| Published today / yesterday / 2–3 days ago                 | +15 / +5 / 0 |
| On the "never" list, under the bar, or a duplicate         | drop         |

Then apply the mix rule (no more than two from one group).

### How each story is written

1. **Headline:** what happened, with the number or the place ("Austin rents fall 4% as new apartments open").
2. **What happened:** two or three short paragraphs of facts, saying where they came from.
3. **What it means for you:** for landlords, short-term rental hosts, house hackers or buyers, whichever fits.
4. **What to do:** one concrete step with the matching link (a calculator, the market's page, Get pre-approved).
5. **Source:** linked and named.

Rules: plain and direct, no hype; never claim more than the source says (if something isn't known, say so in one line); no "buy now", guarantees or forecasts written as fact. Written in David's voice once the voice guide exists.

### Still to decide

- **Byline:** David's name with an "AI-assisted" note, "RealTalk Staff", or David's name only on stories he reviewed.
- **Voice guide:** how David talks, words he uses and avoids, his stances, sample posts. To be drafted from his books and episodes for him to mark up.

Every story still goes through `/review` (`ARTICLE_REVIEWERS`) before it publishes, and reviewers check it against these rules.

### A sixth topic: Jobs

Add `jobs` ("Jobs moving in") to the topics (`src/lib/topics.js` lists the five today). A jobs story carries: market id, company, city, jobs, investment, stage (announced, being built, open, delayed, paused, cancelled), and its source link.

### Close the loop with the market scores

Today the big-employer list is a file built by hand (`scripts/research/job-announcements.json`, 187 projects, checked December 4, 2026), and it only changes when someone edits it. On the server it should become a table:

- When a reviewer approves a jobs story, its project is added to (or updates) the table, including stage changes such as delays and cancellations.
- Layoffs and closures go in the same table with negative jobs.
- `pnpm research:build` reads the table instead of the file, so the growth score and "Higher-paying jobs coming" stay current.

Rules the build already applies (`readAnnouncements` in `scripts/research/build.mjs`): open or being built counts in full, announced 60%, delayed 30%, paused or cancelled 0. Warehouses don't count as higher-paying. These factors only ever raise a score (`lift` in `src/lib/learn/markets/scores.js`), because the list is never complete.

### Checks

- A day has at most six stories, no more than two from one group.
- A city's new short-term rental ban outranks a national market roundup from the same day.
- A celebrity-home story, a "top 10" list and a foreign deal never appear.
- A story the server only has a feed summary for is skipped.
- The same plant announcement from three outlets shows once, written from the company or governor release.
- An Airbnb party story appears only with a lesson for hosts; a plain crime story never does.
- Approving a jobs story adds its project to the market's "Big employers moving in" list after the next research build.

## 13. Home Feed

**Status: built in the browser (December 5, 2026).** The news home has a **Feed** below the top section, in place of the rows of stories (topic pages keep their rows). Two orders: **For you** (ranked) and **Latest** (newest first). Code: `src/lib/home/feed.js` (ranking), `feedItems.js` (item kinds and local content), `feedSources.js` (server routes), `Feed.svelte`, `FeedItem.svelte`, `BreakingBar.svelte`, `saved.svelte.js`, and the Saved page at `/saved`.

Every server-made item is optional: until its route answers, the item stays out of the Feed. Routes marked **new** don't exist yet.

### Items and where they come from

| Item                                                      | Route                                             | Status                                                               |
| --------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------- |
| News stories                                              | `GET /api/v1/articles`                            | Exists. Stories need a `market_id` to rank for members who saved it. |
| Forum posts                                               | `GET /api/v1/posts?limit=40`                      | Exists. The six most-liked stay in "Top in forums" and are left out. |
| Market updates                                            | `GET /api/v1/research/markets` (+ one market)     | Exists, served locally from Census data.                             |
| Jobs moving in                                            | `GET /api/v1/research/employers`                  | Exists, from the hand-built list (§12).                              |
| Today's rates                                             | `GET /api/v1/rates`                               | Waiting on the `rates` flag (§6).                                    |
| New episodes                                              | `GET /api/v1/podcasts/all/episodes`               | Exists.                                                              |
| New members                                               | `GET /api/v1/members/recent?limit=6`              | **New**                                                              |
| Breaking news bar                                         | `GET /api/v1/feed/breaking`                       | **New**                                                              |
| Trending now                                              | `GET /api/v1/feed/trending`                       | **New**                                                              |
| Behind the Shine                                          | `GET /api/v1/textletter/issues/latest`            | **New**                                                              |
| Market update calendar                                    | `GET /api/v1/feed/calendar`                       | **New** (needs an economic calendar source)                          |
| Upcoming live events                                      | `GET /api/v1/events/upcoming`                     | **New** (Spartan League is added in the browser, Thursdays 5 PM PT)  |
| David's X posts                                           | `GET /api/v1/feed/x-posts`                        | **New** (X API for @davidgreene24)                                   |
| Real Talk Shorts                                          | `GET /api/v1/shorts`                              | **New**                                                              |
| Member wins                                               | `GET /api/v1/member-wins`                         | **New** (approved cards only)                                        |
| Deal of the Week                                          | `GET /api/v1/deal-of-the-week`                    | **New**                                                              |
| Quick quiz                                                | `GET /api/v1/feed/quiz`                           | **New**                                                              |
| "Did you know" facts                                      | `GET /api/v1/feed/facts`                          | **New**                                                              |
| Better-Guests listings                                    | `GET /api/v1/better-guests/properties`            | **New** (from better-guests.com, a David company)                    |
| Coast to Coast property of the week                       | `GET /api/v1/coast-to-coast/property-of-the-week` | **New** (Angela picks it; shown on the Wanna getaway? tile)          |
| Run the numbers, free guide, Ask David, David’s companies | none                                              | Built in the browser.                                                |
| Featured market                                           | research markets                                  | Built in the browser: this week's pick of fast-growing big metros.   |

### Route shapes

All public, newest first, cacheable for a few minutes unless noted.

- **`/members/recent`** → `{ members: [{ handle, display_name, avatar_url, location, role, joined_at }] }`. Only members who finished the welcome steps, with only what their profile shows publicly; `role` is the welcome answer.
- **`/feed/breaking`** → `{ breaking: { id, headline, href, time } | null }`. Staff turn it on and off; a new `id` shows it again to members who closed the last one.
- **`/feed/trending`** → `{ trending: { id, headline, happening, why_it_matters, what_to_do, tool: { label, href }, also_trending: [{ headline, href }], sources, discuss_href, updated_at } }`. Drafted by the AI from the news cycle, approved by the team (Master Spec, October 24).
- **`/textletter/issues/latest`** → `{ issue: { id, number, sent_at, bullets: [], image_url, url } }`. `image_url` is the approved masthead; `url` is the hosted issue page. Shown near the top on the day it ships, then as an ordinary item for a week.
- **`/feed/calendar`** → `{ events: [{ id, name, date, impact: 'high'|'normal', question, why_it_matters, href }] }`. Fed dates from the Federal Reserve calendar; other reports from an economic calendar source to be chosen.
- **`/events/upcoming`** → `{ events: [{ id, title, show, starts_at, href }] }`. Greene Room recordings and live sessions.
- **`/feed/x-posts`** → `{ posts: [{ id, text, url, image_url, created_at, replies, reposts, likes }] }`, newest first. Through X's official API, David's @davidgreene24 account only. The website sorts each post by what it says: market takes lean to the left column, posts about a member's cities to the middle, and everything else (behind the scenes, life, fun) to the right.
- **`/shorts`** → `{ shorts: [{ id, title, thumbnail, url, duration, show, published_at }] }`. The best 30 to 60 second moments of each new episode.
- **`/member-wins`** → `{ wins: [{ id, first_name, city, strategy, photo_url, sentence, handle, learn: { label, href }, approved_at }] }`. Only cards the member consented to and David's team approved (Master Spec, November 5). The card's button reads "Meet {first name}" and opens their profile until there's a friends feature.
- **`/deal-of-the-week`** → `{ deal: { id, city, price, rent, details, analyses, posted_at, ends_at, href } }`. City and numbers only, no address; `href` opens the analyses and the vote.
- **`/feed/quiz`** → `{ quiz: { id, question, options: [{ id, label }], answer, explanation, topic } }`. A new question each day. Points stay off while points are off.
- **`/feed/facts`** → `{ facts: [{ id, text, topic, source, as_of }] }`. From the "Did you know" doc (158 facts, still waiting on David's review); facts with numbers need `source` and `as_of`. The browser picks one by the member's strategies, or by day.
- **`/better-guests/properties`** → `{ property_of_the_week: Property | null, new_properties: [Property] }`, with `Property = { id, name, town, photo_url, facts: [], url, listed_at }`. Our server reads it from better-guests.com. David owns Better-Guests, so personalization never boosts them; the property of the week is spread out with the company tiles.
- **`/coast-to-coast/property-of-the-week`** → `{ property: { id, name, town, special, url } | null }`. Angela picks the Coast to Coast Getaways property of the week and its special, so she needs a staff screen to set it (or a field we read from Coast to Coast's site). The Wanna getaway? tile reads "This week: {name} in {town}. {special}" and links to the stay; with no pick it shows the usual line.

### How "For you" ranks (Master Spec, October 21)

- **Interest scores per tag** (kind, topic, market, strategy). Starting weights: profile answer 10 (strategies and saved markets), calculator run 5, guide download 4, post or reply 4, like or save 3, read past 75% or watched past 50% 3, search 2, tap 1, Show less like this −10. Each signal halves every 30 days. The browser counts taps, saves and Show less (`rt-feed-interest`); the others need the server.
- An item's score = points for its kind + freshness (up to 30, halving daily) + 2.5 × its tags' interest (between −40 and +50).
- **Balance:** never three of a kind in a row, and no one interest takes more than 60% of the personal picks.
- **Why you're seeing this** shows on personal picks, with **Show less like this** (hides it and counts −10 against that reason).
- **Fixed places, never personalized:** Trending now first, Behind the Shine second on the day it ships, Today's rates third, Run the numbers fifth, David's companies and the Better-Guests property of the week (one tile at a time, never side by side, each with its ownership note) from seventh on, every sixth item (closer together on a short Feed, never under every third), Featured market tenth, the market calendar twelfth. Personalization never boosts David's companies (The One Brokerage, Coast to Coast, Better-Guests).
- **New dots:** stories, episodes, Behind the Shine, Shorts and member wins show New until they've been on screen for a moment (`rt-feed-seen`).
- **Saved:** stories, episodes and Behind the Shine issues have a bookmark; the Saved page lists them (`rt-saved`).

### Moving it to the server

- `GET /api/v1/feed?order=foryou|latest&cursor=` returns the mixed, ranked items with the same rules, reading the member's saved markets, welcome answers and signals from their account.
- `POST /api/v1/feed/signals` `{ kind, tags, weight }` replaces `rt-feed-interest`; `PUT /api/v1/me/saved` and `/me/seen` replace `rt-saved` and `rt-feed-seen`.
- My dashboard needs the **Personalize my Feed** switch and **Reset my interests** (`resetInterests()` in `feed.js` already clears the browser's copy).

### Questions for David

- **Better-Guests:** does better-guests.com have a list of properties we can read, and who picks its property of the week? (Settled December 6: it's David's company; Angela picks the Coast to Coast Getaways property of the week.)

### Checks

- `src/routes/spec-features.e2e.js`: "home Feed mixes stories, market updates and new members, ranked for you", "home Feed: breaking bar, Trending now, Behind the Shine, quiz, Saved and Show less", and "home Feed: Show less like this hides the item and counts against its reason".
- Forum posts in the feed aren't covered by those tests: in the test browser, forum calls wait on sign-in and never go out (the forum tests fail for the same reason, before and after this change).

## 14. Email capture, newsletter and Ask David (December 10, 2026)

The website side is built and waits behind switches in `src/lib/features.js`. Turn each one on once
its endpoint works. Every endpoint is public, rate limited by IP and validates the email.

**Guide downloads (`guideEmails`):** `POST /api/v1/leads/guides` with `{ email, guide, newsletter }`.

- Add or update the subscriber in Kit (David's CRM) and tag them with the guide id
  (`guide-brrrr`, `guide-house-hacking` and so on), so Claude can follow up by guide.
- If `newsletter` is true, also add them to the Seeing Greene list. Otherwise don't email them
  except to deliver the guide.
- Return `{ ok: true }`; the page then starts the download. Until this is on, guides download with
  no email, as they do today.
- Mortgage leads still go to Jungo, not Kit (David, October 31). Guides aren't mortgage leads.

**Newsletter (`newsletter`):** `POST /api/v1/newsletter/subscribe` with
`{ email, list: 'seeing-greene', source }`. Add to Kit's Seeing Greene list or form. The signup shows
above the footer on every page once this is on (`src/lib/NewsletterSignup.svelte`).

**Ask David (`ask`):** `POST /api/v1/ask` with
`{ name, email, question, video_url, ok_on_show, source }`.

- Store each question, and send it to wherever davidgreene24.com/ask submissions go today (Jotform),
  so Claude's daily check sees both. Questions feed the Seeing Greene run of show.
- `/ask` links to davidgreene24.com/ask until this is on. Once it is, point the home feed's
  "Ask David" item (`src/lib/home/feedItems.js`) at `/ask`.

**Sneaky Rental pre-order popup (`sneakyPreorder`):** `POST /api/v1/leads/sneaky-rental` with
`{ email, source }`. Subscribe the email to Kit form "The Sneaky Rental Strategy – Waitlist"
(id 10142893) and tag it "Sneaky Rental – Pre-Order List" (tag id 25534479) and "Source –
Website/Podcast" (25302034). Return `{ ok: true }`; the popup then sends the visitor to
SneakyRental.com. The popup (`src/lib/SneakyRentalPopup.svelte`) shows 20 seconds into a visit, at
most once every 14 days per browser, and not on sign-in, onboarding, billing or `/ask`. Until this
switch is on, it has no email field and its button goes straight to SneakyRental.com.

**Episode pages:** add `notes` (an array of short lines) and `transcript` (plain text) to each
episode in `GET /api/v1/podcasts/{show}/episodes`. `/podcasts/{id}` shows them when present.
Riverside has the transcripts. For Google, the episode page should also load on the server: today
it fetches in the browser, so search engines see a loading screen.

**Member wins:** already built on the website (home feed). It needs `/member-wins` from §13.

## 15. Trending now (news home, December 10, 2026)

**Website:** `src/lib/news/TrendingTopics.svelte` shows up to five trending topics under the top stories
on the news home (not on topic pages), behind the `trending` switch. Each card shows the topic, why it
matters, a discussion question, how many stories and comments it has, a "Join the discussion" button
and a link to the lead story.

**Endpoint:** `GET /api/v1/news/trending?limit=5` returning

```json
{
	"topics": [
		{
			"id": "airbnb-new-host-rules",
			"label": "Airbnb’s new rules for hosts",
			"why": "What changed for hosts and who it affects.",
			"question": "Will this change how you run your short-term rental?",
			"thread_id": "post-uuid",
			"post_count": 32,
			"updated_at": "2026-12-10T10:00:00Z",
			"articles": [{ "id": "article-uuid", "slug": "...", "headline": "..." }]
		}
	]
}
```

**How the list is made each day:**

- Claude's 3:00 a.m. morning report already gathers RE News. It groups the day's stories into
  3–5 topics, writes the label, the "why it matters" line and a discussion question, and puts them in
  the morning report for David or Angela to approve (nothing publishes without approval).
- Once approved, the server stores the topics and opens one forum thread per topic, posted as
  RTRE Team in the channel that fits (for example `short-and-mid-term-rentals` for Airbnb news), with
  the question and links to the stories. That thread is `thread_id`.
- A topic stays up while it's active. Rank by stories plus forum activity in the last 48 hours, and
  drop it after 3 days with no new stories or comments.
- `post_count` counts replies in the topic's thread plus comments on its stories.

**Turn on:** `trending: true` once the endpoint returns data. Until then the section doesn't show.

## 16. Fed watch (news home and the Rates topic, December 10, 2026)

**Website:** `src/lib/news/FedWatch.svelte` shows the last Fed decision as a verdict card (for example
RAISED, 4.00%–4.25%), a live countdown to the next decision, and a "Read the recap" button. It shows on
the news home and the Rates topic page. It needs no server work.

**Data:** `src/lib/news/fed.js` holds the decision dates (2:00 p.m. Eastern on the last day of each
meeting, from the Fed's revised 2027 calendar of November 12, 2026; the October 26–27, 2027 meeting has
no rate decision) and the last decision. After each meeting, Claude updates `LAST_DECISION` and drafts
the recap post for David's approval. Once the post is published, its slug goes in `recapSlug`, which
turns on the "Read the recap" button.

**Later (optional):** serve both from `GET /api/v1/fed` so updates don't need a deploy.

## 17. Your Market (home feed and welcome, December 11, 2026)

**Website (works now, no server change needed to show it):**

- `/welcome` has a new step, "Which cities are you watching?" (up to 5). `/welcome?step=cities&next=/` opens that step alone.
- The step suggests the city nearest the member: from their IP address when MaxMind is set up, otherwise nothing until they search.
- Everyone sees "Your market" first on the feed (signed in or not), above "Rent in your city", the breaking news bar and the news, on phone and desktop: the cities picked in the welcome step as tags, a one-line summary, price, rent, days on market and new supply with their one-year change, and one chart that shows all four on a single percent-change scale with the picked figure in bold (`src/lib/market/YourMarket.svelte`, `MarketChart.svelte`, `yourMarket.js`). With no cities picked it uses the city nearest the visitor's IP address, without saving it, or offers "Pick your cities" and "Use my location". Below it, "Rent in your city" keeps a city search, the visitor's city tags and one large rent chart.
- The chart opens on the first city picked in the welcome step. Without one it uses the browser's location if the visitor already allowed it, then their IP address (needs the MaxMind keys below), then the main city in their device's time zone, then Phoenix. "Use my location" asks for the exact spot; that position stays in the browser (`src/lib/market/visitorCity.js`).
- The tags beside the search are the visitor's watchlist (`src/lib/market/watchlist.svelte.js`), kept in the browser under `rt-watched-markets`. It starts with the welcome step's cities, or our five main markets, plus the guessed city. Looking up a city adds and selects its tag; the x on any other tag removes it. It is separate from Subscribe on market pages. To follow a member across devices it needs an endpoint.
- Chosen cities are research market ids (e.g. `phoenix-az`), kept in the browser under `rt-member-cities` (`readMemberCities` / `saveMemberCities` in `src/lib/member.js`).

**Served by this web service (like Learn › Markets, §11), open to everyone:**

- `GET /api/v1/research/snapshot?ids=phoenix-az,chicago-il` (up to 5) (not used by the feed since December 14, 2026) returns `{ lines, markets: [{ id, name, state, figures: [{ id: price | rent | dom | inventory | supply, value, change_1y, line: { months, values } | null, source: { name, url }, as_of }] }] }`.
- `GET /api/v1/research/near-me` guesses from the IP address; `?lat=&lon=` uses the browser's location instead. Returns `{ via: ip | browser | null, place: { city, region, lat, lon } | null (IP only, rounded to one decimal), market: { id, name, state, miles } | null }`. Picks the nearest metro within 75 miles that has price data, otherwise the nearest market.

**To finish:**

1. **Charts: done.** `trends.json` is committed (built December 11, 2026: Zillow through October, Realtor.com through November). The live service also rebuilds the lines itself from Zillow and Realtor.com at start-up and every 24 hours (`src/lib/server/research/live.js`, sharing `trendBuild.js` with `pnpm research:trends`), so the live site stays current without a deploy. A failed download keeps the last good lines and retries in an hour. `RESEARCH_LIVE=off` turns it off; local dev uses the committed file. Re-running `pnpm research:trends --refresh` monthly just keeps the shipped copy fresh for cold starts.
2. **IP location.** Create a free MaxMind GeoLite account and set `MAXMIND_ACCOUNT_ID` and `MAXMIND_LICENSE_KEY` on `Web | realtalk`. Free up to 1,000 lookups a day; each IP is looked up at most once a day and the address is never stored. GeoLite's license asks for credit: the rent chart shows MaxMind's credit line whenever the city was guessed from an IP address. Railway must pass the visitor's address in `X-Real-IP` or `X-Forwarded-For`.
3. **Account sync.** Done: `market_ids` is saved with the welcome answers (§4).

**Check:** sign in on a phone, pick Phoenix and Milwaukee on `/welcome?step=cities`, and open the feed. "Rent in your city" opens on Phoenix, and tapping AUS or typing Austin switches the chart.

## 18. Deal funnel forum test and profile windows (December 18, 2026)

- The link between a deal and its Review my deal post is saved on the member's device only (`forumPost` on the deal record in `src/lib/vault/deals.js`). The server should store it with the deal so it follows the member across devices, and `exportDeals` should send it.
- Comments on your posts reads `/me/notifications` and keeps kinds that contain `repl` or `comment` with a `/forums/` link. Confirm the kind names the server sends.
- A post holds one attachment. A dropped deal sends its property (address, photo, beds, baths, square feet) inside the calculation attachment as `deal_address`, `deal_photo` and `deal_specs`, and the site draws the property card from them. If the server rejects those keys, the post goes out with the receipt only. Better: let a post hold a property card and a receipt together.
- Sale price estimates: the calculators show an asking-price estimate from Realtor.com zip data, Zillow's zip-code values for the top third of homes and by bedroom count, (`/api/v1/research/zip-price/{zip}`, served by this web service) and an estimate from comps the member types in. A value estimate for each house with its comparable sales would come from RentCast's value estimate, which uses a RentCast lookup per house. It needs David's OK on a lookup budget and who gets it, and an apps/server endpoint.
- Upcoming webinars reads `src/lib/webinars.js`, which is empty. It needs a real source: a list from David or a server endpoint with `id`, `title`, `startsAt` and `href`.

- **Step records:** each Offer, Escrow and Post closing prep step can save a small record on the deal (`records[stepId]`: lender, amounts, dates, offer status, agent contact, links to the letter, report, receipt or listing). They live only on the device, like `forumPost`, because the deal sync (`exportDeals` / `importDeal`) has no field for them. To sync them, the deals API needs a `records` object (string values only, about 300 characters each) on each deal, and both functions need to carry it.
- **Watchlist contacts:** each Watchlist home can save one contact on the deal (`contact`: `role` of `agent`, `owner` or `wholesaler`, or blank, plus `name`, `email` and `phone`, about 200 characters each) from the Contact details column on `/deals/watchlist`. Like step records, it lives only on the device because `exportDeals` / `importDeal` have no field for it, and it needs a `contact` object on each deal to sync. The Watchlist table at `/track` also saves `lastContact` (a `YYYY-MM-DD` day) on the deal, which needs the same. Notes already sync. Separately, `GET /api/v1/listings/lookup` could fill it in: RentCast's sale listings carry the listing agent's name, phone and email, and its property records carry the owner's name. If the lookup returned those as `listingAgent` and `ownerName`, the Add a property form could save them as the home's contact. This is groundwork for the owner follow-up system.
- **Reminders:** Set reminder on a Watchlist home saves `{ id, dealId, title, place, href, at, done }` in `rt_reminders` on the device (`src/lib/vault/reminders.svelte.js`). Alerts only fire while the site is open in a tab. To remind members when the site is closed, the server needs to store reminders (`GET/PUT/DELETE /api/v1/reminders`), send them as notifications (the Notifications feature) and as web push or email at the due time, and the website would sync with it.

## 19. My doors details and Optimize my portfolio (December 28, 2026)

Branch `david/my-doors-optimize`. My doors works today without a server change. The main numbers a member types save to their account through the current `/portfolio` routes. The rest (asset type, the market rent a house hacker types for their own unit, each loan, each cost, cash put in, renewal dates, manager, photo, size, imported spreadsheet) saves only in that browser, and the page says so. This section moves it to the account.

### What to build

1. **One private column.** Add a nullable `details` JSONB column to the properties table. The server stores it and returns it as is. The site owns its shape (`detailsFrom` in `src/lib/doors/record.js`, with a `version` number inside).
2. **Accept it.** `POST /api/v1/portfolio` and `PUT /api/v1/portfolio/{id}` take an optional `details` object. Leaving it out keeps the saved value. Reject anything that is not an object or is over 500 KB.
3. **Return it to the owner only.** `GET /api/v1/portfolio` includes `details` on each property.
4. **Return the new id.** `POST /api/v1/portfolio` answers `{ "property": { "id": "…" } }`. Today the site has to list everything again and match on the address.
5. **Imported spreadsheets.** `GET` and `PUT /api/v1/portfolio/sheets`, one JSON list per member, 1 MB limit. The site has no call for this yet. Until then "My original display" stays on the device that imported the file.
6. **Photos.** They are JPEGs up to 720 pixels wide, held inside `details.image` as data URLs. That is fine to start. Move them to file storage before the lists get long.
7. **Daily equity and cash flow.** At a glance compares each home with 30 days ago. The site saves one entry a day in that browser (`src/lib/doors/track.js`), only on days the member opens My doors. Store the same daily entry on the server so it follows the member to every device.

### Privacy

`details` holds loan balances, lenders and a property manager's phone and email. It must never appear in `GET /api/v1/doors/{id}`, `GET /api/v1/profiles/{handle}/doors`, town sharing, admin exports or logs, even when the member makes a door public. Deleting a property or an account deletes it. There is no field for a login, password or account number, and the import skips columns that look like one.

### Turning it on

1. Deploy the server change, then set `doorDetails: true` in `src/lib/features.js`.
2. Details already saved in a browser stay there and still show. They reach the account the next time that property is saved.

### Checks

- Save a loan and a photo, sign in on a second device, and see both.
- Make that door public, open it signed out, and confirm the response has no `details`.
- Send another member's property id with `details` and get a 404.

### Optimize my portfolio (on for the beta)

Everything runs in the browser from the member's own numbers, plus `GET /portfolio/optimize/area?city=` on this site. It needs no server work to run. David's call on December 28, 2026: paid features stay open to everyone during the beta. Before it becomes paid:

- **Who gets it.** There is no Elite plan or price yet, and nothing in the code limits it to paying members. It is open to everyone until a tier check is added.
- **Loan rate.** It uses a 6.25% example, labeled as an example, until the `rates` feature is live.
- **Yearly rents.** There is no source, so the "Raise the rent" option never appears. It turns on when `area.rent` has a number.
- **Furnished rents** are ballparks for a whole metro area. Check them against real rentals first.
- **Legal review** of the option wording and the fine print.

### Talk to a professional (off)

Set `CONSULT_WEBHOOK_URL` on Railway to where requests should go, then set `consult: true`. Without the URL the form says it was not sent. Add `/portfolio/consult` to `PAGES` in `scripts/check-pages.js`.

## Member messages (December 31, 2026)

**Website:** `/messages` and `/messages/{handle}` (`src/lib/messages/*`), with a Message button on profiles and People. David's decision: any signed-in member can message any other right away, with no request step. The `messages` flag is off, so the live site hides all of it. `pnpm dev` shows sample chats kept in the browser tab, and nothing is sent.

**Endpoints, all signed in:**

- `GET /api/v1/me/conversations` returns `{ conversations: [{ handle, display_name, avatar_url, profession, unread, blocked, last }] }`. `last` is a message or null.
- `GET /api/v1/me/conversations/{handle}/messages?limit=100` returns `{ messages: [{ id, mine, body, share, created_at }] }`, oldest first, the newest 100.
- `POST` to the same path with `{ body, share }` returns 201 `{ message }`. `body` is 2,000 characters at most and may be empty only when `share` is set.
- `share` is null or `{ kind: 'deal', title, sub, value, image, href }`. Accept `href` only when it starts with `/analyze/`, and `image` only as http or https.
- `POST /api/v1/me/conversations/{handle}/read` clears the unread count.
- `PUT` and `DELETE /api/v1/me/blocks/{handle}`. A blocked member's messages are refused with an error that doesn't say they were blocked.
- Report uses `POST /api/v1/reports` with `target_kind: 'profile'` (section 2).

**Before it opens to everyone:** rate limits on messages and on new chats per day, the new-account link hold and pitch checks from section 2, and deletion of a member's messages with their account. Only the two people in a chat may read it, so decide what a moderator sees when a chat is reported and say so in the privacy policy.

**Turn on:** `messages: true` in `src/lib/features.js`, together with `reports: true`.

## Design system changes (Jason's `systems/design`)

The project rules say not to edit the synced copies in `src/lib/components`. These belong in the design system, then `pnpm design:sync`:

- **PostCard:**
  - a "Report" item in the More menu for posts that aren't yours (today it's a link under the post, outside the card)
  - a slot for the deal stage tag
- **Footer:** a disclosure line slot. Today `src/lib/SiteDisclosure.svelte` sits under the footer.
- **MastheadAccount (account menu):**
  - "My Vault" as a menu item
  - Notifications and Messages with red counts, on phones too. Today `src/lib/AccountMenu.svelte` opens in place of the built-in menu
  - the bell shown for every signed-in member, fed by `unread_count`. Today it only shows in the never-used `subscriber` mode.
- **CalculatorShare (share sheet):** a "Share as image" option. Today it's a button beside Review my deal.
- **CategoryTabs:** icons for the new channels (section 8).

## Lawyer review before launch

- Ownership advisory (footer), Our companies (`/podcasts?tab=partners`), Our promise (`/promise`).
- The privacy and terms changes on December 3: the connection-to-companies paragraph, and the house rules on selling and coaching.
- Where the lending notice must appear and its exact form. It currently shows "The One Brokerage · NMLS #2142653 · Equal Housing Opportunity" on loan prompts, the property panel, the Offer and Escrow checklists, rates and the footer.
- Behind the Shine text consent wording.
- Mentorship page claims (money-back guarantee, prices).
- Checklist lead consent (section 5).

## Waiting on David

- **License numbers:** whether DRE 02042097 and CDI 0M06113 are The One Brokerage's (they're off the site until confirmed). The company NMLS is 2142653; 1668250 is Christian's.
- **Guide PDFs:** the October 21 versions print 1668250. They need the company's 2142653 before they go in the Railway `guides` bucket and get a file name in `src/lib/guides.js` and `crates/guides/src/domain.rs`.
- **Mentorship:** prices and links; whether GreeneHouse checkout opens (it's a waitlist email now); the 1-on-1 offer details.
- **Contacts:** who receives agent-referral requests (the Offer checklist's agent step emails info@davidgreene24.com for now).
- **Forum channels:** approve the list in section 8.
- **RealTalk Recommends:** approve the picks in `src/lib/server/research/recommended.js` (proposed after the crime data is in).
- **Market scores:** the cut-offs and weights in `src/lib/learn/markets/scores.js`.
- **News rules:** set December 6 (section 12, six a day). Still open: the byline, the voice guide, and a sixth topic for jobs.
- **Rental data:** whether to pay for RentCast, and for which zip codes (section 11, "Rental demand").
- **Old URLs:** any other old realtalkrealestate.com links worth redirecting. `src/lib/redirects.js` has the ones the Internet Archive knows.
