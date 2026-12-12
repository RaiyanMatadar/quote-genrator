---
name: ui-review
description: "Use whenever asked to review, audit, or critique a screen, component, diff, PR, or full page across accessibility, layout, copy, typography, color, visual polish, and motion."
---

# Cross-Discipline UI Review

Run a structured, evidence-backed UI review by delegating domain checks to the project's owning skills and consolidating into one ranked report.

## Rules

1. **Read-only by default:** Treat review requests as read-only unless the user asks to apply fixes.
2. **Evidence over taste:** Cite `path/to/file:line` and observed computed/rendered state (via `verify-quote-generator` when runtime verification is needed). Mark uninspected runtime behavior as `Not verified` rather than guessing.
3. **Scope resolution:** If reviewing uncommitted changes or a branch, inspect `git diff` and flag `Introduced` / `Regression` findings separately from `Pre-existing` issues.
4. **Cheaper fix wins:** Prefer **Delete** → **Use native HTML/platform** → **Reuse existing token (`global.css`)** → **Correct value** → **Add new token/wrapper**.

## Domain Execution Order

Load and check each owning skill in order so foundational issues aren't masked by polish:
1. `accessibility-and-layout` (WCAG 2.2 focus/ARIA/forms, responsive `375px`/`768px`/`1440px`, RTL, UI copy)
2. `ui-design-system` (warm editorial tokens, light/dark contrast, typography/tabular-nums, surfaces/icons)
3. `web-motion` (animation gate, curves/durations, composite-only properties, `prefers-reduced-motion`)
4. `mobile-native` / `fix-layout-shift` (when reviewing touch chrome or dynamic loading/CLS)

## Severity & Escalation Triggers (`HIGH` on sight)

- Missing accessible name, missing `:focus-visible` indicator, or pointer-only interaction
- Missing `prefers-reduced-motion` guard on motion
- Clipped, overlapped, or unreachable control/content at `375px` or `200%` zoom
- Rendered contrast pair failing WCAG AA (`4.5:1` text, `3:1` large text / UI boundary)
- State/error conveyed by color alone, or destructive action without confirmation/undo
- Truncated critical value with no way to view it, or error with no recovery path

Consolidate repeated symptoms (e.g., same missing token across multiple files) into one root-cause finding (max 15 findings).

## Output Format

Follow [references/review-format.md](./references/review-format.md) (Scope & Coverage table, Ranked Findings table, Verification, Verdict).
