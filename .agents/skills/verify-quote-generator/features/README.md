# Quote Generator Free verification map

This directory is the maintained source for verifying the user-facing behavior of Quote Generator Free. Read the index before driving the app, then use the matching feature file as the recipe.

## Baseline preconditions

- Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs gate` after code edits so `astro check`, `tsc --noEmit`, and `astro build` reflect the current code in `dist/`.
- Launch an isolated verification instance with `node .agents/skills/verify-quote-generator/scripts/verify.mjs launch` (starts `astro preview` on port `4322+` with `--ignore-lock` and a headless Chrome/Edge CDP browser with a fresh temporary `--user-data-dir`).
- Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs doctor` and require `healthy: true`, `port !== 4321`, and the expected title.
- Never drive the user's interactive dev server on port `4321` or an instance not started by this verification run.

## Driving conventions

- Start every recipe from the baseline state unless its preconditions say otherwise.
- Wait for React island hydration (`verify.mjs browser wait-hydrated`) before interacting with `#editor` controls on `/`.
- Prefer ARIA roles and accessible names over CSS selectors; fall back to stable IDs (`#doc-title`, `#quotation-print-target`, `#global-lang-select`) where controls share names across mobile/desktop slots.
- Treat every command as literal. Keep quoted names and flags unchanged.
- Do not remove proof artifacts during cleanup; `verify.mjs cleanup` preserves `artifactsDir`.

## Proof and skip reporting

- Capture the user action and the resulting state, not only the initial load.
- UI proof includes an ARIA snapshot (`verify.mjs browser snapshot`) and a PNG screenshot (`verify.mjs browser screenshot`) plus `verify.mjs browser errors --strict`.
- Persistence proof includes a page reload or second view (`History` modal, `localStorage` read) confirming the stored value survives.
- Record the feature ID and entry point used with every artifact.
- Report an unreachable path with the attempted command and the unmet precondition; do not report a skipped entry point as verified through a different path.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behavior. It then uses exactly four H2 sections in this order:

1. `Sub-features` lists short IDs with one line for each behavior.
2. `How to get to it (user POV)` lists every user entry point.
3. `Driving it with verify.mjs` starts with `Preconditions:` and uses labeled bullets that pair each user action with an exact command and observable result.
4. `Gotchas` lists traps that can waste or invalidate a verification run.

## Features

- [Pages, routes, and SEO](./pages-and-routes.md) covers all static Astro routes, canonical links, sitemaps, and `404`/`500` error pages.
- [Quote and invoice editor](./quote-and-invoice-editor.md) covers Quotation/Invoice switching, metadata, client fields, line items, taxes/discounts, live A4 preview sync, and `localStorage` auto-save.
- [Templates, branding, and PDF viewer](./templates-branding-and-viewer.md) covers the 5 templates, accent colors, currency switching, full-screen PDF viewer modal, and PDF export trigger.
- [Draft history and reset](./draft-history-and-reset.md) covers saving drafts, starting a new document with confirmation modal, restoring drafts, and deleting history entries.
- [i18n, theme, and contact](./i18n-theme-and-contact.md) covers 12-language UI switching (including Arabic RTL isolation), dark/light theme persistence, and the `/contact/` form.
