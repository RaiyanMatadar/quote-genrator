---
name: tailwind-4-docs
description: "Use whenever writing, reviewing, or refactoring Tailwind CSS v4 utilities, `@theme` design tokens, `@custom-variant dark`, responsive/hover variants, CSS custom property syntax `bg-(--token)`, or editing `src/styles/global.css`, `.astro`, or `.tsx` class lists."
compatibility: Requires git, Python 3, and internet access only if downloading the optional full tailwindcss.com MDX snapshot.
---

# Tailwind CSS v4 Guidance

Use this skill for Tailwind CSS v4 utilities, CSS-first `@theme` configuration, dark mode variants, and v3→v4 migration checks.

## Workflow

1. Read [references/engineering-playbook.md](./references/engineering-playbook.md) and [references/gotchas.md](./references/gotchas.md) first—they are bundled locally and answer most implementation/review questions without network access.
2. Check if the optional full MDX snapshot exists (`references/docs/` and `references/docs-index.tsx`).
   - If present and fresh, look up exact page slugs in `references/docs-index.tsx` and read only the matching file in `references/docs/`.
   - If missing and deeper official doc text is needed, ask the user or run (with permission):
     ```powershell
     python .agents/skills/tailwind-4-docs/scripts/sync_tailwind_docs.py --accept-docs-license
     ```
3. Apply project conventions from [src/styles/global.css](../../../src/styles/global.css):
   - Use Tailwind v4 parenthesized CSS var syntax (`bg-(--color-sheet)`, `text-(--color-ink-warm)`) rather than v3 bracket syntax (`bg-[var(--...)]`) or hardcoded hex values.
   - Remember `@custom-variant dark (&:where(.dark, .dark *));` is used—do not assume `prefers-color-scheme` media dark mode.
   - Put element resets (like `select`, `:focus-visible`) inside `@layer base` so utility classes can override them cleanly.

## References

- [references/engineering-playbook.md](./references/engineering-playbook.md) — implementation, refactor, and review playbook.
- [references/gotchas.md](./references/gotchas.md) — v3→v4 migration pitfalls and breaking changes.
- [references/docs-source.txt](./references/docs-source.txt) — snapshot metadata.
