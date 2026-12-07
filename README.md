# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
pnpm dlx sv@1.3.0 create --template minimal --no-types --add prettier eslint playwright="demo:no" --install pnpm web
```

## Adding features

Add features to your project with `sv add`:

```sh
npx sv add
```

For example, to add Tailwind CSS:

```sh
npx sv add tailwindcss
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.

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

| Variable                                                          | Value                                                                                           |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `API_ORIGIN`                                                      | the Go API's private address, e.g. `http://${{Server \| realtalk.RAILWAY_PRIVATE_DOMAIN}}:8080` |
| `PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`                | the production Clerk keys                                                                       |
| `PUBLIC_STRIPE_PRICE_ID_MONTHLY`, `PUBLIC_STRIPE_PRICE_ID_YEARLY` | the Stripe price IDs                                                                            |

The browser calls `/api/*` on the web's own domain. `src/hooks.server.js` forwards those
requests to `API_ORIGIN`; in `pnpm dev`, Vite forwards them to `localhost:8080`.
