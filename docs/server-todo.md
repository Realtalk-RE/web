# Server work to finish the Master Spec features

The website side of these features is built in this repo (branch `david/edits`, December 2026). Each one needs a server change in Jason's `apps/server` before it can go live. The server code wasn't available when this was written, so this file is the hand-off.

**How to finish a feature:**

1. Build its endpoints below.
2. Turn its flag on in `src/lib/features.js`.
3. Run the checks at the end of its section.

Features with no flag already work in the browser today and gain account sync from the server.

Source of the requirements: the Claude Doc "Real Talk Real Estate — App Build Plan", Master Spec tab, plus its "Community platform v2" and "GreeneHouse setup" tabs.

| Feature                               | Flag                       | Website files waiting on it                                                                                               |
| ------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Reports and moderation                | `reports`                  | `src/lib/forums/ReportButton.svelte`, `report()` in `src/lib/forums/api.js`                                               |
| Notifications                         | `notifications`            | `src/routes/me/notifications/*`, `listNotifications()` in `src/lib/forums/api.js`, `src/routes/analyze/ReviewDeal.svelte` |
| Daily rates                           | `rates`                    | `src/lib/rates/*`, `src/routes/rates/*`, `src/routes/analyze/TodaysRate.svelte`                                           |
| Behind the Shine signup               | `textletter`               | `src/routes/behind-the-shine/+page.svelte`                                                                                |
| Forum channels                        | `channels` (not wired yet) | `src/lib/components/CategoryTabs`, `src/lib/calculators/reviewDeal.js`                                                    |
| Deal Funnel (sync)                    | none, works in browser     | `src/lib/vault/deals.js`                                                                                                  |
| Welcome answers (sync)                | none, works in browser     | `src/lib/member.js`, `src/routes/welcome/+page.svelte`                                                                    |
| Terms acceptance and account deletion | none                       | `src/lib/auth.js`, `src/routes/me/settings/[section]/+page.svelte`                                                        |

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

**Website:** new members see `/welcome`.

- Name and town are saved with `PUT /api/v1/me/profile` (`display_name`, `location`), which already exists.
- "What describes you" and strategies are kept in the browser (`rt-member`).

**Server:** add `role` (`new` | `investor` | `agent` | `lender` | `contractor` | `manager`) and `strategies` (array of `long-term`, `house-hack`, `brrrr`, `short-term`, `mid-term`, `flip`, `section-8`) to the profile. Return them from `GET /me/profile`.

Then:

- change `src/lib/member.js` to read and write the server, and send any browser answers up once
- pros (agent, lender, contractor, manager) get the "pro disclosure" label on their profile and posts, per Our promise

## 5. Deal Funnel and My Vault

**Website:**

- `/funnel` (its own tab in the top bar) is the Deal Funnel. Saved properties (always) and tracked calculator results move through four steps: `analyze` → `offer` → `escrow` → `vault` (moved to My Vault), or `passed`.
- Four dashes at the top of the page and on each deal fill in as the deal moves along.
- Offer and Escrow each have a checklist, kept per deal in `checks`:
  - offer: `preapproval`, `agent`, `offer`
  - escrow: `inspection`, `appraisal`, `loan`, `insurance`, `walkthrough`
- "Closed: move to My Vault" sets the stage to `vault` and opens `/vault` (owned properties, under the member's account) with the add form filled in from the deal.
- Older browser data used `analyzed`, `pursuing`, `contract` and `closed`. `deals.js` maps them to the new steps on read; the server import should do the same.
- Everything is stored in the browser:
  - `rt_vault_deals` holds stages, checks, hidden and tracked results
  - `rt_analyze_properties` and `rt_analyze_results` already existed
- `src/lib/vault/deals.js` is the only file that touches storage. Its function names and shapes are the contract to keep.

**Endpoints (signed in):**

- `GET /api/v1/me/deals` returns `{ deals: [Deal] }`.
- `POST /api/v1/me/deals` creates a deal from `{ kind: 'property' | 'result', title, calculator_id, values, stage }`.
- `PATCH /api/v1/me/deals/{id}` accepts `{ stage?, checks?, hidden?, post_id? }` and appends to `stage_history`.
- `DELETE /api/v1/me/deals/{id}`.
- Deal shape: `{ id, kind, title, calculator_id, values, stage, checks: { preapproval, agent, offer, inspection, appraisal, loan, insurance, walkthrough }, post_id, stage_history: [{ stage, at }], created_at, updated_at }`.
- `title` may be a street address. It is private to the owner and never returned on public endpoints.
- **Import:** on first sign-in after this ships, the website posts its browser deals, saved properties and past results once. The server de-dupes by address key or by `calculator_id` plus values.
- **Saved properties:** move `rt_analyze_properties` to the server too (`GET/PUT /api/v1/me/properties`), since a saved property is a deal.

**Forum link:**

- When a member posts a deal from a calculator, store `deal_id` on the post.
- `GET /posts` and `GET /posts/{id}` return `deal_stage`, which the website shows as a tag ("In escrow") on the post.
- Moving the deal's stage updates the post. The stage tag needs a slot in `PostCard`; see Design system.

**Checklist leads:**

- Today the Offer checklist's pre-approval and agent steps, and the Escrow checklist's loan step, open an email to Intake@TheOneBrokerage.com and info@davidgreene24.com.
- Replace them with `POST /api/v1/leads` taking `{ kind: 'preapproval' | 'agent', deal_id, name, phone, email, best_time }`. It sends the One Brokerage lead into Jungo with the deal's numbers, logs consent, and returns `{ ok }`.
- Then change `src/lib/vault/Checklist.svelte` to a short form instead of `mailto:`.

## 6. Daily One Brokerage rates

**Website:**

- `src/lib/rates/rates.js` reads `GET /api/v1/rates` and shows:
  - a "Today's rates" band on the home feed
  - `/rates`
  - a "Today's One Brokerage rate" box in every calculator with a rate step, which fills an empty rate box once and offers "Use today's rate"
- Rates older than 3 days are treated as missing.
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

**Proposal (David to approve):** channels by purpose instead of property type:

- `analyze-my-deal`: calculator posts land here
- `ask-seeing-greene`
- `just-closed`
- `financing`
- `contractor-bids`
- `general`

Property type becomes a separate `property_type` field used as a filter.

**Server:**

- accept the new category ids and `property_type` on `POST /posts`
- filter `GET /posts?category=&property_type=`
- migrate existing posts: current category becomes `property_type`, and the new category is `analyze-my-deal` if the post has a calculation, otherwise `general`

**Website after:**

- new channel icons in `CategoryTabs` (Design system)
- `FORUM_FOR` in `src/lib/calculators/reviewDeal.js` becomes `analyze-my-deal`
- a property type filter in the feed

## 9. Greene Room (Spaces)

`src/lib/spaces/data.js` is mocked. The spec's live room ("The Greene Room") needs real room endpoints: list rooms, join, and the speaker queue. Podcasts links to `/spaces` as "The Greene Room".

## 10. Deal card link previews

"Share as image" already makes the image in the browser (`src/lib/calculators/dealCard.js`). Later, a server-made preview image for links (`/og/deal?...`) lets a shared calculator link show the card in texts and social posts.

---

## Design system changes (Jason's `systems/design`)

The project rules say not to edit the synced copies in `src/lib/components`. These belong in the design system, then `pnpm design:sync`:

- **PostCard:**
  - a "Report" item in the More menu for posts that aren't yours (today it's a link under the post, outside the card)
  - a slot for the deal stage tag
- **Footer:** a disclosure line slot. Today `src/lib/SiteDisclosure.svelte` sits under the footer.
- **MastheadAccount (account menu):**
  - "My Vault" as a menu item
  - the bell shown for every signed-in member, fed by `unread_count`. Today it only shows in the never-used `subscriber` mode.
- **CalculatorShare (share sheet):** a "Share as image" option. Today it's a button beside Review my deal.
- **CategoryTabs:** icons for the new channels (section 8).

## Lawyer review before launch

- Ownership advisory (footer), Our companies (`/companies`), Our promise (`/promise`).
- The privacy and terms changes on December 3: the connection-to-companies paragraph, and the house rules on selling and coaching.
- Where the lending notice must appear and its exact form. It currently shows "The One Brokerage · NMLS #2142653 · Equal Housing Opportunity" on loan prompts, the property panel, the Offer and Escrow checklists, rates and the footer.
- Behind the Shine text consent wording.
- Mentorship page claims (money-back guarantee, prices).
- Checklist lead consent (section 5).

## Waiting on David

- **License numbers:** whether DRE 02042097 and CDI 0M06113 are The One Brokerage's (they're off the site until confirmed). The company NMLS is 2142653; 1668250 is Christian's.
- **Guide PDFs:** the October 21 versions print 1668250. They need the company's 2142653 before they go in `static/guides/` and get a file name in `src/lib/guides.js`.
- **Mentorship:** prices and links; whether GreeneHouse checkout opens (it's a waitlist email now); the 1-on-1 offer details.
- **Contacts:** who receives agent-referral requests (the Offer checklist's agent step emails info@davidgreene24.com for now).
- **Forum channels:** approve the list in section 8.
- **Old URLs:** any other old realtalkrealestate.com links worth redirecting. `src/lib/redirects.js` has the ones the Internet Archive knows.
