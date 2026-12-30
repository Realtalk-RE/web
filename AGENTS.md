# apps/web

The hub `AGENTS.md` (`../../AGENTS.md` from this repo root, or https://github.com/Realtalk-RE/realtalk) is the master copy of the shared rules and production warnings. This file carries only what is specific to this repo.

## Developing

`pnpm install`, then `pnpm dev`. `pnpm dev` and `pnpm build` first run `pnpm sync`. In `pnpm dev`, Vite forwards `/api/*` to the Rust API on `localhost:8080`. `pnpm test` runs `test:unit`, then builds the site, serves it on port 4173 and runs every Playwright `*.e2e.js` file under `tests/` and `src/routes/`.

## Checks

`pnpm lint` runs every mechanical rule: `sync:check` (the copies of `../../systems/design` and COETMap have not drifted), `design:check` (no hand-rolled color, type, spacing, radius, shadow, motion or z-index, no raw form element or hand-built overlay outside `src/lib/components/`), `comments:check` (no comment in any tracked file), prettier and eslint. The hooks in `.claude/hooks/` block the same design and layout cases as they are written. Run `pnpm lint` and `pnpm test` before calling work done.

`src/lib/components/`, `src/lib/styles/*.css` and `vendor/coet-map` are copies made by `pnpm sync`. Never edit them; change `../../systems/design` or `~/COET/Libraries/COETMap` and sync.

Legacy `design:check` counts live in `scripts/design-baseline.json` and can only go down. `pnpm design:check -- --all` lists every violation. Run `pnpm design:baseline` after fixing violations to lock the lower counts in; never to accept new ones.

## Layout rule

The checks cannot see these, so check them yourself before any UI change:

- Full-bleed rows (tabs, pill rails, charts) use `.rt-bleed`, and their rules and scrollers run edge to edge.
- Charts are never in a card. Menu and search are one icon-button everywhere.
- Skeletons match the element: copy the layout of the one dynamic element that is loading (container, columns, gaps, image ratio, line count, height) through its component's `loading` prop. Known titles, tabs, labels and buttons render for real. Never skeleton a whole page or use a generic shape where a component is coming. Change the skeleton in the same edit as the layout.
- Reuse a design-system component before writing one. Add missing ones to `../../systems/design/`.
- Size to the parent: `width: 100%`, never `100vw` or `calc(50% - 50vw)`. The sidebar lives inside the page shell and every page sits beside it.
- Done means a 390px and a 1440px screenshot in the real app shell, left and right edges aligned down the whole screen, nothing overlapping the sidebar, and no sideways scroll.

## Suggestion rule

Every empty box a member fills in shows a suggested value in gray whenever we can work one out accurately (an estimate from their other answers, a typical figure for their market). They can keep the gray suggestion without typing, and Next works on it, or type their own. A suggestion never counts as their answer until they keep it, and a box with no accurate suggestion stays empty rather than showing a guess. This covers calculators, onboarding, forms and settings.

## Search rule

Stories and forum threads reach search engines and AI answers only if the first HTML holds the whole page. A page made from member or newsroom content loads it in `+page.server.js`, answers a missing item with a real 404, and passes a title, description and `jsonLd` to `src/lib/Seo.svelte`. Add its addresses to `src/routes/sitemap.xml/+server.js` and a check to `tests/first-html.e2e.js`, which reads pages without running scripts. Threads nobody has answered stay `noindex`.

## Page check

`pnpm pages:check` opens every page at 390px and 1440px on the mock site, starting server-mock and web-mock itself if they are off. No UI change is done until it passes. Add new pages to the list in `scripts/check-pages.js`. When the owner reports a visual fault it missed, teach `scripts/page-faults.js` to catch it, with a planted example, in the same change as the fix.

`.githooks/pre-push` runs it on every push and stops the push when it fails. It takes several minutes, so push in the background or with a 10 minute timeout. Never skip it with `--no-verify`; fix the page. It checks the files on disk, including unsaved work from other chats. A fresh clone turns it on once with `git config core.hooksPath .githooks`.

## Market research data

Learn › Markets is served from JSON files in `src/lib/server/research/`, built from free public data. Downloads are cached in `.cache/research/` (not committed); add `--refresh` to download again.

| Command                           | Writes                                        | Key in `.env`                                                                                         |
| --------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `pnpm research:build`             | `markets.json` and `hoods.json`               | optional `BLS_API_KEY` for job growth, free from https://data.bls.gov/registrationEngine/             |
| `node scripts/research/crime.mjs` | `.cache/research/crime-by-county.json`        | `DATA_GOV_API_KEY`, free from https://api.data.gov/signup/. Run it before `research:build` for crime. |
| `pnpm research:trends`            | `trends.json`, the monthly Your market charts | none                                                                                                  |
| `pnpm research:summaries`         | `summaries.json`                              | `ANTHROPIC_API_KEY`                                                                                   |

`AIRBTICS_API_KEY` in `.env.example` (short-term rental data) comes from https://app.airbtics.com/api-dashboard; no script reads it yet.

## Deploying to Railway

Railway builds this repo (`Realtalk-RE/web`) with the `Dockerfile`. The settings for
`Web | realtalk` and `Web | davids` are in `.railway/railway.ts`. Pushing does not apply them.
With Railway CLI 5.42.1 or newer, linked to the `production` environment:

```bash
npm install --prefix .railway
railway config plan
railway config apply
```

`railway.json` stays until that file has been applied; Railway stops reading it on 2027-01-01.
The repo has to build on its own, so nothing in it may point outside this folder:

- **Design system.** `scripts/sync-design.js` copies the web files from `../../systems/design`
  into `src/lib/components` and `src/lib/styles` as real, committed files. It runs before
  every `dev` and `build`. Never edit the copies; edit `systems/design`, then run
  `pnpm design:sync` and commit. `pnpm sync:check` fails when the copies have drifted.
- **Map library.** `scripts/sync-coet-map.js` does the same for `@coet/map`, copying
  `~/COET/Libraries/COETMap` into `vendor/coet-map`. Update with `pnpm vendor:sync`.
- **No build-time variables.** Every variable in `src/env.js` is read when the server starts,
  so the image builds without secrets.

Service settings:

| Setting        | Value                                                          |
| -------------- | -------------------------------------------------------------- |
| Root Directory | empty (the repo root)                                          |
| Builder        | Dockerfile (from `.railway/railway.ts`)                        |
| Target port    | the port in `railway logs \| grep -i listening`, normally 8080 |

Service variables (runtime):

| Variable                                                          | Value                                                                                             |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `API_ORIGIN`                                                      | the Rust API's private address, e.g. `http://${{Server \| realtalk.RAILWAY_PRIVATE_DOMAIN}}:8080` |
| `PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`                | the production Clerk keys                                                                         |
| `PUBLIC_TESTING`                                                  | `on` while beta testing is open, see Beta testing switch                                          |
| `FEEDBACK_WEBHOOK_URL`                                            | where feedback and testing comments go, e.g. a Slack incoming webhook                             |
| `PUBLIC_STRIPE_PRICE_ID_MONTHLY`, `PUBLIC_STRIPE_PRICE_ID_YEARLY` | the Stripe price IDs                                                                              |

The browser calls `/api/*` on the web's own domain. `src/hooks.server.js` forwards those
requests to `API_ORIGIN`; in `pnpm dev`, Vite forwards them to `localhost:8080`.

## Beta testing switch

`PUBLIC_TESTING` on the web service opens and closes testing with no code change. Set it to `on` and Railway restarts the service with testing open for every visitor; set it to `off` or remove it to close. While it is on:

- `/testing` lists every feature with something to try and a Works or Broken mark, kept in the tester's browser. It is a 404 while testing is off.
- Right-clicking anywhere opens a quick comment box with tips on how to describe a fix. Shift and right-click, or right-clicking a text box, gives the browser's own menu. Phones use Send feedback on the site map, linked from the footer.
- The first line of the ticker at the top says testing is on and links to the list. Someone who has closed the ticker does not see it.

Comments and results go through `/feedback/send` to `FEEDBACK_WEBHOOK_URL`, for example a Slack channel. Without that variable each one opens the tester's email app instead. The list is built from `MENU`, `MENU_EXTRAS` and `SECTIONS` in `src/lib/nav.js`, so a new menu page joins it by itself; give it its own task in `src/lib/testing/features.js`.

## Branch rule

`jason/edits` is the owner's playground, and work from every cloud session goes there. Start from the latest `origin/jason/edits`, not `main`. If a session has to use its own `claude/*` branch, open its pull request into `jason/edits`. Never push, merge or open a pull request into `main` unless the owner asks for it in that session, because `main` deploys to production.

## Production warnings

Pushing main in apps/web or apps/server deploys to production. Railway builds and ships every push to main automatically, and nothing stages it first. Check lint, tests and git status, commit only the files for the task, and get the owner's yes before pushing.

The local .env in apps/server points at the production database through an SSH tunnel (last confirmed by the owner in November 2026; nobody may open it to re-check), so writes, migrations and authenticated API tests run from a laptop hit production. Treat cargo run -p rt-dev -- migrate and cargo run -p rt-dev -- run as production changes unless the owner has confirmed otherwise. cargo run -p rt-dev -- test is safe: it ignores .env and uses a disposable container.
