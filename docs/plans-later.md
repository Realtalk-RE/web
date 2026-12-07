# Plans for after the beta (free, Plus, Elite)

**Status (December 4, 2026):** saved for later. During the beta every signed-in member gets every
feature, free. The switch is `BETA` in `src/lib/beta.js`; set it to `false` and the limits below
come back. The code for each one is already built and waits behind that switch.

Signing in is still required during the beta wherever it was before (saving, market research,
posting).

## The ideas

| Feature                                                              | Free                 | Plus             | Elite            |
| -------------------------------------------------------------------- | -------------------- | ---------------- | ---------------- |
| News stories                                                         | 5 a month            | Unlimited        | Unlimited        |
| Deal checks (calculators run from a story)                           | 4 a month            | Unlimited        | Unlimited        |
| Calculators                                                          | Every one, unlimited | ✓                | ✓                |
| Saving properties and results                                        | ✓ (free account)     | ✓                | ✓                |
| Make it work (what has to change to hit your goal)                   | 3 tries              | 3 tries          | Unlimited        |
| Markets: search every city and zip code                              | ✓                    | ✓                | ✓                |
| Markets: Cash flow and Growth scores and key numbers on every market | ✓                    | ✓                | ✓                |
| Markets: full report (every number, industries, rental demand)       |                      | ✓                | ✓                |
| Markets: zip-code neighborhoods                                      |                      | ✓                | ✓                |
| Markets: Compare                                                     |                      | ✓                | ✓                |
| Find my market (the quiz)                                            | Top match            | Full ranked list | Full ranked list |
| RealTalk Recommends                                                  | 1 look a month       | 1 look a month   | Unlimited        |

Open questions for David: prices for Plus and Elite, whether Plus is renamed Pro, and whether
the market limits above are right.

## Where each limit lives

- News and deal checks: `useMeter()` in `src/lib/meter.js` (counts on apps/server; signed-out
  visitors in the browser).
- Plus and Elite checks for calculators: `isPlusMember()` in `src/lib/calculators/savedProperties.js`
  and `isEliteMember()` in `src/lib/calculators/makeItWork.js`.
- Markets: `tierOf()` in `src/lib/server/research/serve.js` (what the server sends) and
  `MarketGate` in `src/lib/learn/markets/MarketGate.svelte` (what the page shows).
- RealTalk Recommends monthly look: `src/routes/learn/markets/recommended/+page.svelte`.
- The header's Subscribe button opens the plans again (`src/lib/SiteHeader.svelte`); during the
  beta it goes to `/beta`.

## What apps/server needs before the plans go live

- `GET /api/v1/me/membership` → `{ tier: 'free' | 'plus' | 'elite' }` for the signed-in member.
  Every check above reads it. Until it exists, everyone counts as free.
- An Elite plan in checkout and on the plans screen (only Plus exists today).
- Count RealTalk Recommends looks and Make it work tries on the account, not in the browser.
- Details for markets are in `docs/server-todo.md` §11.
