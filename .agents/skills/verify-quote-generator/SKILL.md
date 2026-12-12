---
name: verify-quote-generator
description: "Use after any code or style change to `.astro`, `.ts`, `.tsx`, or `.css` files, or when asked to test, typecheck, build, lint, audit static routes, or verify the live Quote Generator Free UI (Astro 7 + React 19 + Tailwind CSS v4), PDF preview, drafts, i18n, or dark/light mode in a real browser."
---

# Verify Quote Generator Free

This skill verifies **Quote Generator Free** end to end: Astro/TypeScript typechecks, production static builds (`dist/`), HTTP/SEO validation across every static route, and real-browser verification of the interactive React 19 quotation & invoice workspace via Chrome DevTools Protocol (CDP).

Before driving any UI journey, read [the feature map](./features/README.md) and follow the matching feature recipe.

## Build & Type Gate

Run this after every code change before launching or shipping:

```powershell
node .agents/skills/verify-quote-generator/scripts/verify.mjs gate
```

What `gate` runs and enforces:
1. `node node_modules/astro/bin/astro.mjs check` — Astro + TypeScript diagnostics across all `.astro`, `.ts`, and `.tsx` files (must finish with `0 errors`).
2. `node node_modules/typescript/bin/tsc --noEmit` — strict TypeScript check via `tsconfig.json`.
3. `node node_modules/astro/bin/astro.mjs build` — builds the static production bundle to `dist/`.
4. Asserts all expected outputs exist in `dist/`: `index.html`, `about/index.html`, `contact/index.html`, `privacy-policy/index.html`, `terms/index.html`, `404.html`, `500.html`, `sitemap.xml`, and `sitemap-index.xml`.

## Launch

Start an isolated `astro preview` server on port `4322` (or next free port, never `4321`) paired with an isolated headless Chrome/Edge CDP browser with a fresh temporary `--user-data-dir`:

- **Across multiple tool calls in Antigravity (`IsDaemon: true`):** Windows terminates non-daemon child process trees when a `run_command` finishes, so launch with `--foreground` as a daemon task (`IsDaemon: true`):

```powershell
node .agents/skills/verify-quote-generator/scripts/verify.mjs launch --foreground
```

Then run `doctor --wait` to confirm readiness before driving.

- **Inside a single shell script / interactive terminal:**

```powershell
node .agents/skills/verify-quote-generator/scripts/verify.mjs launch
```

- **Isolation:** The user's interactive `astro dev` server commonly runs on `http://localhost:4321`. `verify.mjs launch` passes `--ignore-lock` and refuses port `4321` when occupied, guaranteeing two instances can run side by side without touching the user's dev server or browser `localStorage`.
- **Dev-mode option:** Pass `--mode dev` only when specifically testing Astro dev/HMR behavior; default `--mode preview` tests the real static `dist/` output.
- **Readiness:** `launch` returns JSON only after `http://127.0.0.1:<port>/` responds HTTP `200` and the headless CDP target is connected. Record the printed `artifactsDir` path for proof verification after cleanup.

## Doctor

Run this read-only check before driving or whenever anything looks off:

```powershell
node .agents/skills/verify-quote-generator/scripts/verify.mjs doctor --wait
```

Verifies:
- Bridge, Astro preview server, and headless browser PIDs spawned by this run are alive.
- Preview port is isolated (`port !== 4321`).
- `GET /` returns HTTP `200` with `<title>` containing `Quote & Invoice Generator`.

## Drive

Run the static route and SEO check across every generated page and sitemap:

```powershell
node .agents/skills/verify-quote-generator/scripts/verify.mjs routes
```

Drive the live React 19 UI using `verify.mjs browser` with real ARIA roles, accessible names, labels, and stable DOM IDs from this repository:

- Navigate & hydrate the main workspace:
  - `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser goto /`
  - `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser wait-hydrated`
- Key stable handles on `/`:
  - Document type radios: `--role radio --name "Quotation"` / `--role radio --name "Invoice"`
  - Document metadata: `#doc-title` (`--role textbox --name "Document Title"`), `#doc-number` (`--role textbox --name "Quote #"` or `"Invoice #"`), `#doc-po`, `#doc-issue-date`, `#doc-due-date`
  - Toolbar controls: `--role combobox --name "Template"`, `--role combobox --name "Currency"`, `--role combobox --name "Site Language"`, `--role button --name "History"`, `--role button --name "New"`, `--role button --name "Print"`, `--role button --name "Download PDF"`, plus accent color buttons (`"Geist Black"`, `"Vercel Blue"`, `"Emerald"`, `"Indigo"`, `"Violet"`, `"Rose"`, `"Amber"`)
  - Line items: `--role button --name "Add Item"`, `--role textbox --name "Item 1 description"`, `--role spinbutton --name "Item 1 Qty"`, `--role spinbutton --name "Item 1 Rate"`, `--role checkbox --name "Include item 1 in tax calculation"`, `--role button --name "Duplicate item 1"`, `--role button --name "Delete item 1"`
  - Preview & Full Viewer: `#quotation-print-target`, `--role button --name "Full Viewer"`
  - Header controls: `--selector "#global-lang-select"`, `--role button --name "Toggle theme"`
- For the exact step-by-step commands per journey, see the feature files in [`features/`](./features/README.md).

## Evidence

Proof artifacts default to the run's isolated `artifactsDir` under the OS temp directory (`%TEMP%\verify-quote-generator-artifacts\<run-id>\` on Windows) so the git working tree stays clean and evidence survives `cleanup`.

Proof standards:
1. **Exercise the real user path:** Drive inputs, buttons, and selects through `verify.mjs browser` (never mutate `localStorage` directly to fake a UI flow).
2. **Capture action and resulting state:** Capture both the mutated editor/preview state (or reload persistence check) and an ARIA snapshot + PNG screenshot showing the app identity (`Quote Generator Free` / `#quotation-print-target`).
3. **Assert zero runtime errors:** Run `verify.mjs browser errors --strict` at the end of every journey to prove zero console errors, uncaught exceptions, or unexpected HTTP `>= 400` responses occurred.
4. **Verify persistence side effects:** For draft auto-save, history, language, and theme flows, reload or open a second view (`History` modal, page reload) and verify `localStorage` + rendered DOM agree.

## Cleanup

Always tear down the verification instance after passing or failing:

```powershell
node .agents/skills/verify-quote-generator/scripts/verify.mjs cleanup
```

What `cleanup` does:
- Gracefully shuts down and kills **only** the exact PIDs spawned by this verification run (bridge PID, Astro preview server PID, and headless Chrome/Edge PID).
- Deletes the temporary `--user-data-dir` browser profile and active run state file.
- **Never** kills processes by name, **never** touches the user's dev server on port `4321`, and **never** removes `artifactsDir` proof files.

## Helpers

Executable helper: [`.agents/skills/verify-quote-generator/scripts/verify.mjs`](./scripts/verify.mjs) (Node 24+, zero external dependencies).

```powershell
# 1. Typecheck + build + verify dist outputs
node .agents/skills/verify-quote-generator/scripts/verify.mjs gate

# 2. Launch isolated preview server + headless CDP browser
node .agents/skills/verify-quote-generator/scripts/verify.mjs launch

# 3. Verify instance health
node .agents/skills/verify-quote-generator/scripts/verify.mjs doctor

# 4. Verify all built pages, canonicals, sitemaps, and 404 handling
node .agents/skills/verify-quote-generator/scripts/verify.mjs routes

# 5. Drive UI & capture proof
node .agents/skills/verify-quote-generator/scripts/verify.mjs browser goto /
node .agents/skills/verify-quote-generator/scripts/verify.mjs browser wait-hydrated
node .agents/skills/verify-quote-generator/scripts/verify.mjs browser snapshot --path quote/after.aria.txt
node .agents/skills/verify-quote-generator/scripts/verify.mjs browser screenshot --path quote/after.png
node .agents/skills/verify-quote-generator/scripts/verify.mjs browser errors --strict

# 6. Tear down spawned processes (preserves artifactsDir)
node .agents/skills/verify-quote-generator/scripts/verify.mjs cleanup
```
