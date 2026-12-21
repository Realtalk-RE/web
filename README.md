# RealTalk web

The RealTalk website: SvelteKit, Svelte 5, pnpm. Rules for working here are in `AGENTS.md`.

## Developing

```sh
pnpm install
pnpm dev
```

`pnpm dev` and `pnpm build` first run `pnpm sync`, which copies the design system and the map library into this repo. In `pnpm dev`, Vite forwards `/api/*` to the Rust API on `localhost:8080`.

| Command            | What it does                                                                                                                              |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`        | `sync:check`, `design:check`, `comments:check`, prettier and eslint                                                                       |
| `pnpm format`      | prettier, writing the fixes                                                                                                               |
| `pnpm test`        | runs `test:unit`, then builds the site, serves it on port 4173 and runs every Playwright `*.e2e.js` file under `tests/` and `src/routes/` |
| `pnpm test:unit`   | `node --test tests/unit/*.test.js`                                                                                                        |
| `pnpm pages:check` | opens every page at 390px and 1440px on the mock site and fails on visual faults; pre-push runs it too                                    |
| `pnpm build`       | the production build, started with `pnpm start`                                                                                           |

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
| `PUBLIC_STRIPE_PRICE_ID_MONTHLY`, `PUBLIC_STRIPE_PRICE_ID_YEARLY` | the Stripe price IDs                                                                              |

The browser calls `/api/*` on the web's own domain. `src/hooks.server.js` forwards those
requests to `API_ORIGIN`; in `pnpm dev`, Vite forwards them to `localhost:8080`.
