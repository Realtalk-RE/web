# Plan: win over the BiggerPockets audience

**Status (December 10, 2026):** ideas from David's review of realtalkrealestate.com. Nothing here
is built yet unless it says so, and each item needs David's yes before anyone builds it. The pitch
is simple: run by an investor, not owned by a lender or private equity.

## 1. Fix first (empty or broken things a new visitor sees)

- [ ] **Feed shows only company promos.** The Stories/Podcasts tabs and the For you/Latest feed show
      no articles. Load RE News blog posts, episodes and Behind the Shine issues before launch.
- [ ] **Forums show one thread.** Import the 36 seed threads in `docs/seed/forum-seed-threads.json`
      (section 4) once David approves them.
- [ ] **Duplicates.** The "New to real estate investing?" block shows twice. The Spartan League and
      Coast to Coast Getaways promos each show twice in the feed.
- [x] **Placeholder.** Done December 10: 12 of the 13 guide PDFs are in the Railway `guides` bucket (private; the server signs
      five-minute links at `GET /api/v1/guides/{id}/link`, and `/guides/{id}/download` redirects there) with the
      NMLS fixed to 2142653. The Rehab Toolkit PDF wasn't in storage, so it still says Coming soon.
- [ ] **Event time.** Spartan League shows "Dec 11, 1:00 AM UTC". Show the visitor's local time and
      the year.

## 2. Trust

- [ ] Label every David Greene company card ("A David Greene company.") and allow at most one in
      each screenful of the feed. The rule already exists for Better Guests (`docs/server-todo.md`);
      apply it to The One Brokerage, Coast to Coast Getaways, DG Mastermind and Spartan League too.
- [ ] Reword or back up "No gurus, no paid referrals" next to the in-house offers.
- [ ] Lender and agent finder with outside reviews, not only The One Brokerage. The One Brokerage
      can't offer perks or incentives, only its service.
- [ ] Explain how the buy-vs-rent poll mixes starting numbers with member votes.

## 3. Features BiggerPockets members expect

- [ ] **Profiles and reputation:** member profiles showing their markets, strategy, deals done and
      helpful-answer badges.
- [ ] **Share a deal analysis to the forum:** already planned as the `analyze-my-deal` channel
      (`docs/server-todo.md` §8). BiggerPockets charges for this, so keep it free.
- [ ] **Local groups:** each market page gets its own forum filter (posts tagged with the market)
      and a list of local events.
- [ ] **"Coming from BiggerPockets?" page:** one-click signup and a free month of Pro once paid plans
      are on (`docs/plans-later.md`).
- [ ] **David as host:** "Former host of the BiggerPockets Podcast" near the top of the home page,
      with the episode catalog easy to find.
- [ ] **Weekly live Q&A:** Seeing Greene questions answered live (The Greene Room, §9), and the
      replay posted to the forum the same day.
- [ ] **Preview content** on Videos, Learn, Map and Deal Funnel. They are link-only today.

## 4. Forum seed threads

File: `docs/seed/forum-seed-threads.json` (44 threads, 6 pinned). The house hacking channel has 8
advice threads from David (loans, numbers, renting rooms, screening, living next to tenants, the exit
plan and common mistakes) plus 2 discussion threads. The same list is in the Master
Spec file register as a CSV.

- Every thread is posted as **David Greene** or **RTRE Team**, never as an invented member.
- `channel` uses the proposed channels in `docs/server-todo.md` §8, including the strategy channels
  (`house-hacking`, `brrrr`, `long-distance`, `short-and-mid-term-rentals`,
  `multifamily-and-commercial`). Until §8 is approved, the server can map them all
  to the current categories.
- `market` and `city_label` tag the five market threads, so they show on that market's page.
- **Server:** a one-time import script that creates each thread under the David Greene or RTRE Team
  account, pins the five marked `pinned`, and skips any id it already imported.

## 5. Market photos

Done. Every market already uses a real photo of that city with the photographer's credit, so no API
keys are needed:

- the five main markets (PHX, AUS, DFW, IND, LAS): Unsplash photos in `src/lib/market/markets.js`;
- every other metro: Wikimedia Commons photos with their license in `src/lib/market/photos.js`.

Adding photos for a new market follows the same pattern: pick the photo, add its id, credit and source
link, and the page shows the credit. Cost: $0. The Unsplash or Pexels API (both free) is only worth
adding if the photos have to be picked automatically, for example a different photo for every
neighborhood.

## 6. Learn tab

Today `/learn` has two subjects, Construction and Markets (`src/lib/learn/subjects.js`). New subjects
to add, in order of value:

1. [ ] **Learning paths from David's books:** Long-Distance Real Estate Investing, BRRRR, Better Than
       Cash Flow, Pillars of Wealth, The Sneaky Rental Strategy, and the Top Producer Series for
       agents. Each path has short lessons, a checklist and the matching free guide.
2. [ ] **Episode lessons:** each episode becomes a 5-minute lesson with three quiz questions and a link
       to the full show.
3. [ ] **Deal Deep Dive breakdowns:** the real numbers from each deal, with a "Run this deal" button
       that opens the calculator filled in.
4. [ ] **101 tracks:** Financing (DSCR, hard money, HELOC, second homes; ties to Mortgage Monday),
       Short-term rentals (Short Term Talk) and Commercial (Real CRE).
5. [ ] **First 90 days:** a beginner path with a checklist that tracks progress, plus badges that
       show on the member's profile.
6. [ ] **Glossary:** every term links to the calculator that uses it.
7. [ ] **Free guides:** House Hackers, BRRRR, Long-Distance, Pillars of Wealth, Deal Analysis
       Checklist, Investor's Loan Playbook, Blueprint for Buyers and Sellers, Better Than Cash Flow,
       Sold, Skill and Scale. All are in the prototype file storage.
8. [ ] **Live Q&A replays:** sorted by topic.
9. [ ] **After the beta (Pro/Elite):** completion certificates and advanced paths
       (`docs/plans-later.md`).

Each new subject is one entry in `SUBJECTS` plus its route under `src/routes/learn/`, built from
design-system components.

## 7. More improvements (December 10, 2026)

- [x] **Guides ask for an email** before the download (switch `guideEmails`; server: `docs/server-todo.md` §15).
- [x] **Seeing Greene signup** above the footer on every page (switch `newsletter`; §15).
- [x] **Add to home screen** button above the footer on phones that support it. The site already
      has its app manifest and icons. No server work.
- [x] **Ask David** page at `/ask` (switch `ask`; §15). Linked in the footer under Tools.
- [x] **Episode pages** show show notes and a transcript when the server sends them, with proper
      titles for Google (§15).
- [x] **Member wins:** already built; waiting on `/member-wins` (§14).
- [x] **Page speed:** checked. The 1 MB file is the map, and it only loads on map pages. Nothing to do.
- [x] **Trending now** on the news home: daily trending topics (like Airbnb's new rules), each with a
      discussion question and a forum thread (switch `trending`; server and daily workflow:
      `docs/server-todo.md` §16).
