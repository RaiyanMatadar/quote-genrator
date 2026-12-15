---
name: ui-design-system
description: "Use whenever styling, creating, or polishing UI components, colors, dark/light themes, contrast, typography, surfaces, borders, border-radius, shadows, icons, buttons, inputs, cards, or modals in `.astro`, `.tsx`, or `.css` files."
---

# UI Design System (Colors, Typography & Surface Craft)

Maintain visual consistency with this project's warm editorial design tokens in [src/styles/global.css](../../../src/styles/global.css) and shared components in `src/components/ui/`.

## 1. Color System & Contrast

- **Reuse project tokens—never hardcode hex or old `neutral-*`/`zinc-*`/`blue-*` classes in app/landing UI.** The full table lives in [DESIGN.md](../../../DESIGN.md).
  - **Preferred (new and redesigned UI):** semantic tokens that swap under `html.dark`, so no `dark:` pair is needed: `bg-page`, `bg-surface`, `bg-surface-sunken`, `text-fg`, `text-fg-secondary`, `text-fg-muted`, `border-line` (decorative), `border-line-strong` (input/control edges, ≥ 3:1), `bg-primary` / `text-on-primary` / `--color-primary-hover` / `--color-primary-soft`, `--color-danger*`, `--color-caution*`, `--color-focus`.
  - **Legacy pairs (still valid until migrated):** light `--color-desk` (`#F6F7F4`), `--color-sheet` (`#FFFFFF`), `--color-surface-card` (`#EFF1EC`), `--color-ink-warm` (`#0F172A`), `--color-body-warm` (`#475569`), `--color-muted-warm` (`#56627A`), `--color-hairline-warm*`; dark `--color-*-dark`; accent `--color-accent` (`#047857`), `--color-accent-hover`, `--color-accent-text-dark` (`#34D399`), `--color-positive*`, `--color-warning*`, `--color-error-deep`, `--color-error-text-dark`, `--color-viewer-*`.
  - `--color-faint` (`#94A3B8`) is for icons and decoration only, never text (2.6:1).
- **One primary filled CTA per view:** Put `--color-accent` fill on the primary action; keep peer buttons neutral.
- **Check both themes and hover states:** Never let dark-mode hover darken text onto a dark surface.
- **PDF paper isolation:** Printable/previewed document sheets (`#quotation-print-target` and `PdfViewerModal` paper wrapper) stay isolated light paper (`bg-white text-[#171717]`, `colorScheme: 'light'`); do not alter user-selectable PDF template designs or `ACCENT_COLORS` presets unless explicitly requested.

## 2. Typography

- **Loaded families:** `Fraunces Variable` (`--font-serif`, display/section headings only: `text-display`, `text-title`) and `Geist Variable` (`--font-sans`, all UI and body). `Geist Mono Variable` is reserved for PDF templates and document mockups; site UI uses Geist + `tabular-nums` for numbers.
- **Scale & line-height:** Unitless line-height (`1.1` display, `1.2–1.3` headings, `1.5–1.6` body). Never use weights `100–300` below `18px`.
- **Tabular figures:** Always add `tabular-nums` (`font-variant-numeric: tabular-nums`) on currency amounts, totals, quantities, dates, zoom `%`, and counters.
- **Wrapping & tracking:** `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs, `break-words` / `min-w-0` + `truncate` for long client names/emails/IDs. Keep `letter-spacing` in `em`.
- **Mobile inputs:** Keep inputs `>= 16px` on mobile (`text-base sm:text-xs`) where appropriate to avoid iOS Safari auto-zoom, and ensure utility overrides don't collide (e.g., don't put `text-xs` and `text-base` in the same class string).

## 3. Surfaces, Radius, Shadows & Controls

- **Elevation:** Use `shadow-whisper` (`--shadow-whisper`) for resting cards and `shadow-lift` (`--shadow-lift`) for modals, toasts, and floating bars.
- **Concentric radius:** Outer radius ≈ inner radius + padding when nesting padded layers (`rounded-2xl` cards → `rounded-xl` inner panels/inputs → `rounded-lg` table cells; pill buttons `rounded-full`).
- **Interactive polish:** Give clickable controls `cursor-pointer`, explicit hover/focus-visible states (`:focus-visible` uses `--color-accent`), and crisp tactile press feedback (`active:scale-[0.97]` or `active:scale-[0.98]`).
- **Icons:** Use `lucide-react` consistently with `currentColor` and `aria-hidden="true"` when decorative alongside text. Keep `overscroll-behavior: contain` on scrollable modal/dropdown bodies.

## References (Load Only When Needed)

- Color & contrast: [contrast.md](./references/contrast.md), [color-usage.md](./references/color-usage.md), [token-naming.md](./references/token-naming.md), [palette-structure.md](./references/palette-structure.md), [palette-generation.md](./references/palette-generation.md), [color-formats.md](./references/color-formats.md)
- Typography: [spacing-and-sizing.md](./references/spacing-and-sizing.md), [wrapping-and-punctuation.md](./references/wrapping-and-punctuation.md), [details-and-accessibility.md](./references/details-and-accessibility.md), [variable-fonts-and-opentype.md](./references/variable-fonts-and-opentype.md), [choosing-fonts.md](./references/choosing-fonts.md), [css-cheat-sheet.md](./references/css-cheat-sheet.md)
- Surfaces & icons: [surfaces.md](./references/surfaces.md), [icons.md](./references/icons.md)
