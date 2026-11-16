# apps/web — design system rule

See `/CLAUDE.md` (repo root) for the full rule: all UI here must be built by importing
components and tokens from `systems/design/` (copied into `src/lib/components/` by `pnpm design:sync`; never edit the copies) — never
hand-rolled colors, fonts, radii, shadows, or duplicate one-off primitives. A `PreToolUse`
hook in this directory's `.claude/settings.json` mechanically blocks the raw-value cases;
see `systems/design/README.md` for the component list and `systems/design/tokens/*.md` for
the tokens.
