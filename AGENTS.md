# apps/web

The hub `AGENTS.md` (`../../AGENTS.md` from this repo root, or https://github.com/Realtalk-RE/realtalk) is the master copy of the shared rules and production warnings. This file carries what Codex and Gemini need when they are opened inside this repo alone.

## Design system rule

See `../../AGENTS.md` for the full rule: all UI here must be built by importing
components and tokens from `../../systems/design/` (copied into `src/lib/components/` by `pnpm design:sync`; never edit the copies) — never
hand-rolled colors, fonts, radii, shadows, or duplicate one-off primitives. A `PreToolUse`
hook in this directory's `.claude/settings.json` mechanically blocks the raw-value cases;
see `../../systems/design/README.md` for the component list and `../../systems/design/tokens/sveltekit/tokens.css` for
the tokens.

## Layout rule

Before any UI change:

- One gutter, `--rt-gutter`. Spacing only from `--rt-space-1` to `--rt-space-8`.
- No `padding-inline`, `margin-inline`, or negative margins in screens. Full-bleed rows (tabs,
  pill rails, charts) use `.rt-bleed`, and their rules and scrollers run edge to edge.
- Charts are never in a card. Menu and search are one icon-button everywhere.
- Skeletons match the element: copy the layout of the one dynamic element that is loading (container, columns, gaps, image ratio, line count, height) through its component's `loading` prop. Known titles, tabs, labels and buttons render for real. Never skeleton a whole page or use a generic shape where a component is coming. Change the skeleton in the same edit as the layout.
- Reuse a design-system component before writing one. Add missing ones to `../../systems/design/`.
- Size to the parent: `width: 100%`, never `100vw` or `calc(50% - 50vw)`. The sidebar lives inside
  the page shell and every page sits beside it.
- Done means a 390px and a 1440px screenshot in the real app shell, left and right edges aligned
  down the whole screen, nothing overlapping the sidebar, and no sideways scroll.

`pnpm pages:check` opens every page at 390px and 1440px on the mock site, starting server-mock and
web-mock itself if they are off, and fails on off-center pills, dead or broken links, broken pictures,
blank search boxes, uneven cards or buttons in a row, sideways scroll, crashes and "undefined"
text. No UI change is done until it passes. Add new pages to the list in `scripts/check-pages.js`.
When the owner reports a visual fault it missed, teach `scripts/page-faults.js` to catch it, with a
planted example, in the same change as the fix.

`.githooks/pre-push` runs it on every push and stops the push when it fails. It takes several
minutes, so push in the background or with a 10 minute timeout. Never skip it with `--no-verify`;
fix the page. It checks the files on disk, including unsaved work from other chats. A fresh clone
turns it on once with `git config core.hooksPath .githooks`.

`.claude/hooks/enforce-layout.cjs` blocks the mechanical cases. This replaces the old rule that
rows own their padding.

`pnpm design:check` (part of `pnpm lint`) fails on any hand-rolled color, shadow, font size,
weight, line height, letter spacing, spacing off the `--rt-space-*` scale, radius, motion duration
or easing, or z-index in a `.svelte` style block or `style` attribute. It also fails a raw `<button>`, `<input>`, `<select>`, `<textarea>` or `<dialog>` outside `src/lib/components/`, and a hand-built `position: fixed` overlay, because a component already does that job. Legacy counts live in
`scripts/design-baseline.json` and can only go down. `pnpm design:check -- --all` lists every
violation. Run `pnpm design:baseline` after fixing violations to lock the lower counts in; never to
accept new ones.

## Engineering rules

- Write no code comments in any language or file type, including config and markdown code blocks.
- Add no new dependency without a clear need.
- Run `pnpm lint` and `pnpm test` before calling work done.
- Update docs in the same change when behavior changes, and delete docs that become wrong.
- Never expose credentials. Keys live in the git-ignored `.env`. Do not read, print, copy or commit it.
- Ask before any destructive action, any production action, and any push.

## Production warnings

Pushing main in apps/web or apps/server deploys to production. Railway builds and ships every push to main automatically, and nothing stages it first. Check lint, tests and git status, commit only the files for the task, and get the owner's yes before pushing.

The local .env in apps/server points at the production database through an SSH tunnel (last confirmed by the owner in November 2026; nobody may open it to re-check), so writes, migrations and authenticated API tests run from a laptop hit production. Treat cargo run -p rt-dev -- migrate and cargo run -p rt-dev -- run as production changes unless the owner has confirmed otherwise. cargo run -p rt-dev -- test is safe: it ignores .env and uses a disposable container.
