---
name: fix-layout-shift
description: "Use whenever diagnosing or fixing layout shift (CLS), jumping or jittering content, font-swap flicker (`Fraunces`/`Geist`), images/iframes shifting on load, dynamic buttons resizing when labels change, validation errors pushing controls, or hydration shifts on `/`, `.astro`, or `.tsx` components."
---

# Fixing Layout Shift (CLS)

Find content that moves when the user did not trigger movement, trace it to its cause, and fix the cause at the source—never by hiding, fading, or delaying content.

## Hard Rules

1. **Test cold, slow, and across breakpoints.** Measure at mobile (`375px`–`390px`) and desktop (`1440px`) with cache disabled / throttled network; fast localhost hides font and hydration shifts.
2. **Fix the cause, not the symptom.** Reserve exact dimensions (`aspect-video`, `min-height`, explicit `width`/`height`), use metric-matched font fallbacks (`size-adjust`, `ascent-override`), and apply `tabular-nums` to changing numbers. Never mask a jump with fade-in or `min-height: 100vh`.
3. **Distinguish expected movement from shifts.** Content moving *immediately* from a direct user action (opening an accordion, adding a line item) is expected; movement from late data, font swap, validation reflow, or delayed banners is a bug.
4. **Stop-at-load misses real bugs.** Check post-interaction shifts too: inline validation errors, button label swaps (`Download PDF` → `Generating PDF...`), numeric updates, hover borders/bolding, modal scroll-lock jumps, and toasts.

## Workflow

1. **Map routes & interactions:** Check static routes (`/`, `/about/`, `/contact/`, `/privacy-policy/`, `/terms/`) and interactive flows in `QuoteApp` (editor typing, validation errors, tab switching, `HistoryModal`, `PdfViewerModal`).
2. **Measure shifts:**
   - Use `verify-quote-generator`'s CDP harness (`.agents/skills/verify-quote-generator/scripts/verify.mjs`) or Chrome DevTools Performance (Layout Shifts track) with Slow 4G + cache disabled.
   - If full throttled video capture is requested and `playwright-core` is available, `scripts/shifts.cjs` can record before/after videos.
3. **Diagnose from [references/catalog.md](./references/catalog.md):** Load it to match causes (fonts, images, async data, skeletons, changing numbers, hover/focus borders, scrollbar lock, hydration, `dvh`/`svh`).
4. **Fix at the source:** Update the shared component or token in `src/styles/global.css`, `src/layouts/Layout.astro`, or `src/components/`.
5. **Re-verify** both initial load and post-interaction states at mobile and desktop widths.

## Output Format

Report findings ordered worst-first by severity (**Mis-tap** → **Jump** → **Jitter**) with `file:line`, cause, fix, and verification method (measured vs inferred from code).
