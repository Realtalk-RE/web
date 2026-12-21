# apps/web

The hub `AGENTS.md` (`../../AGENTS.md` from this repo root, or https://github.com/Realtalk-RE/realtalk) is the master copy of the shared rules and production warnings. This file carries only what is specific to this repo.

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

## Page check

`pnpm pages:check` opens every page at 390px and 1440px on the mock site, starting server-mock and web-mock itself if they are off. No UI change is done until it passes. Add new pages to the list in `scripts/check-pages.js`. When the owner reports a visual fault it missed, teach `scripts/page-faults.js` to catch it, with a planted example, in the same change as the fix.

`.githooks/pre-push` runs it on every push and stops the push when it fails. It takes several minutes, so push in the background or with a 10 minute timeout. Never skip it with `--no-verify`; fix the page. It checks the files on disk, including unsaved work from other chats. A fresh clone turns it on once with `git config core.hooksPath .githooks`.

## Production warnings

Pushing main in apps/web or apps/server deploys to production. Railway builds and ships every push to main automatically, and nothing stages it first. Check lint, tests and git status, commit only the files for the task, and get the owner's yes before pushing.

The local .env in apps/server points at the production database through an SSH tunnel (last confirmed by the owner in November 2026; nobody may open it to re-check), so writes, migrations and authenticated API tests run from a laptop hit production. Treat cargo run -p rt-dev -- migrate and cargo run -p rt-dev -- run as production changes unless the owner has confirmed otherwise. cargo run -p rt-dev -- test is safe: it ignores .env and uses a disposable container.
