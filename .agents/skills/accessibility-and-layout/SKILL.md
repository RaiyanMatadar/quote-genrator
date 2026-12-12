---
name: accessibility-and-layout
description: "Use whenever building or reviewing accessibility (WCAG 2.2, ARIA, keyboard navigation, focus traps, form validation, screen readers), responsive layout/spacing/grids, 12-language i18n & Arabic RTL (`dir=\"rtl\"`), or UI copy (labels, errors, empty states, confirmations) in `.astro` or `.tsx` files."
---

# Accessibility, Layout & UI Copy

Ensure every flow is keyboard-operable, screen-reader-clear, responsive from `375px` to `1440px`, RTL-safe across all 12 supported languages, and written in clear, consistent copy.

## 1. Accessibility (WCAG 2.2 AA)

- **Native elements first:** Use `<button>` for actions and `<a href>` for links—never `<div onClick>`.
- **Focus indicators:** Style `:focus-visible` only (already configured in `global.css`); never use `outline-none` without a verified `3:1` contrast replacement. Pad scroll targets with `scroll-padding-block-start` / `scroll-mt-*` so sticky headers never obscure focused anchors.
- **Full keyboard & focus management:**
  - `Escape` closes modals/dropdowns (`ModernModal`, `PdfViewerModal`, `CurrencySelector`, mobile menu); arrow keys navigate listboxes.
  - Custom `role="dialog" aria-modal="true"` overlays move focus inside on open and restore focus to the trigger on close (`focusUtils.ts`).
  - Provide single-pointer button alternatives (`Move up`/`Move down`) for any reorder/drag action.
- **Forms & validation:** Validate on submit/export rather than disabling buttons prematurely. Set `aria-invalid="true"`, link inline errors via `aria-describedby`, announce via `role="alert"` / `role="status"`, and focus the first invalid field.
- **Accessible names & contrast:** Every icon-only button requires a descriptive `aria-label` (naming the action, not the icon). Never convey state by color alone—pair color with icon or text. Text must hit `4.5:1` (`3:1` large text / UI boundaries).
- **Reduced motion & zoom:** Never set `user-scalable=no` or `maximum-scale=1`; support `200%` text resize and `320px–375px` reflow with zero horizontal overflow.

## 2. Layout, Responsiveness & i18n / RTL

- **Group with space before lines:** Keep at least `2×` spacing between groups vs within a group; reserve borders for cards, tables, and input boundaries.
- **Shared alignment & flex safety:** Put `min-w-0` on flex/grid children that contain `truncate` text or wide inputs so long client names/emails never push sibling buttons off-screen at `375px`.
- **Order & content breakpoints:** Keep DOM order aligned with visual reading order; collapse grids based on content fit rather than arbitrary assumptions.
- **RTL & localization safety:** Project supports 12 languages including Arabic (`dir="rtl"`). Use logical spacing/alignment (`text-start`, `ps-*`/`pe-*`, `ms-*`/`me-*`) for direction-dependent UI, wrap mixed-direction strings in `<bdi>` or `dir="auto"` (e.g., currency symbols), and allow room for longer German/French/Spanish translations.

## 3. UI Copy & Microcopy

- **Verb-first buttons & clear links:** Use action labels (`Download PDF`, `Create Another Quote`), never `OK` or `Click here`.
- **Helpful inline errors:** State what failed and how to fix it next to the failing field (no `Oops!` or blame).
- **Confirmations & empty states:** Destructive dialogs name the action and object (`Delete draft`, `Create New Quote`); empty states explain what appears there and give one forward action.
- **Sentence case & realistic placeholders:** Match existing `uiTranslations.ts` terminology; placeholders show realistic examples, never replace `<label>`.

## References (Load Only When Needed)

- Accessibility: [focus-and-keyboard.md](./references/focus-and-keyboard.md), [forms.md](./references/forms.md), [hit-areas.md](./references/hit-areas.md), [motion-and-zoom.md](./references/motion-and-zoom.md), [screen-readers.md](./references/screen-readers.md), [semantics-and-aria.md](./references/semantics-and-aria.md)
- Layout & RTL: [grouping-and-alignment.md](./references/grouping-and-alignment.md), [spacing-and-adaptivity.md](./references/spacing-and-adaptivity.md)
- Writing & i18n strings: [writing-patterns.md](./references/writing-patterns.md)
