# apps/web — design system rule

See `/CLAUDE.md` (repo root) for the full rule: all UI here must be built by importing
components and tokens from `systems/design/` (copied into `src/lib/components/` by `pnpm design:sync`; never edit the copies) — never
hand-rolled colors, fonts, radii, shadows, or duplicate one-off primitives. A `PreToolUse`
hook in this directory's `.claude/settings.json` mechanically blocks the raw-value cases;
see `systems/design/README.md` for the component list and `systems/design/tokens/*.md` for
the tokens.

## Layout rule

Read `systems/design/tokens/layout.md` before any UI change. Short version:

- One gutter, `--rt-gutter`. Spacing only from `--rt-space-1` to `--rt-space-8`.
- No `padding-inline`, `margin-inline`, or negative margins in screens. Full-bleed rows (tabs,
  pill rails, charts) use `.rt-bleed`, and their rules and scrollers run edge to edge.
- Charts are never in a card. Menu and search are one icon-button everywhere.
- Reuse a design-system component before writing one. Add missing ones to `systems/design/`.
- Done means a 390px screenshot with left and right edges aligned down the whole screen.

`.claude/hooks/enforce-layout.cjs` blocks the mechanical cases. This replaces the old rule that
rows own their padding.
