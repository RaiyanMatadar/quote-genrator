# Design System — Quote Generator Free

Derived from the approved StageShow hero section and extended across the website with layered light and dark themes. PDF templates and print sheets stay strictly light paper (`#FFFFFF` / `#0F172A` / `color-scheme: light`).

## 0. Semantic Tokens (use these for all new and redesigned UI)

These tokens swap automatically under `html.dark`, so components don't need `dark:` pairs. The legacy light/dark pairs below remain until each surface is migrated.

| Token / utility | Light | Dark | Role |
|---|---|---|---|
| `--color-page` · `bg-page` | `#F6F7F4` | `#0B0F17` | Page background |
| `--color-surface` · `bg-surface` | `#FFFFFF` | `#131A24` | Cards, inputs, panels |
| `--color-surface-sunken` · `bg-surface-sunken` | `#EFF1EC` | `#1A2331` | Wells, toolbars, tracks |
| `--color-fg` · `text-fg` | `#0F172A` | `#F1F5F9` | Headings, primary text |
| `--color-fg-secondary` · `text-fg-secondary` | `#475569` | `#CBD5E1` | Body copy |
| `--color-fg-muted` · `text-fg-muted` | `#56627A` | `#94A3B8` | Captions, metadata (≥ 5.4:1 on every surface) |
| `--color-line` · `border-line` | `#E2E8F0` | `#263244` | Decorative dividers only |
| `--color-line-strong` · `border-line-strong` | `#848FA1` | `#5B6B80` | Input/control edges (≥ 3:1) |
| `--color-primary` · `bg-primary` / `text-primary` | `#047857` | `#34D399` | Primary action, links |
| `--color-primary-hover` | `#065F46` | `#6EE7B7` | Primary hover |
| `--color-on-primary` · `text-on-primary` | `#FFFFFF` | `#0B0F17` | Text on primary fill |
| `--color-primary-soft` | `#ECFDF5` | emerald 14% | Selected/active tints |
| `--color-danger` / `-soft` | `#B91C1C` / `#FEF2F2` | `#F87171` / red 12% | Errors, destructive |
| `--color-caution` / `-soft` | `#B45309` / `#FEF3C7` | `#FBBF24` / amber 14% | Warnings |
| `--color-focus` | `#047857` | `#34D399` | Global `:focus-visible` ring |

- **Type:** `text-display` (Fraunces h1), `text-title` (Fraunces h2), `text-heading` (Geist h3), `text-lead`, `text-base`, `text-sm`, `text-caption` (12px floor for UI). Sizes under 12px only inside scaled document mockups.
- **Radius:** `rounded-chip` 6px · `rounded-field` 10px (buttons, inputs) · `rounded-card` 16px (cards, modals, sheets) · `rounded-paper` 2px (document sheets) · `rounded-full`.
- **Elevation:** `shadow-raised` (hovered interactive cards, sticky header), `shadow-overlay` (popovers, modals, toasts), `shadow-paper` (document sheets). Dark mode swaps these for border-based depth.
- **Layout:** `max-w-page` (1200px), `max-w-prose` (68ch); spacing `--space-1…--space-32` on a 4px base.
- **Motion:** `--ease-out` `cubic-bezier(0.23, 1, 0.32, 1)` (enter/hover/press), `--ease-in-out` `cubic-bezier(0.77, 0, 0.175, 1)` (on-screen movement), `--ease-drawer` (sheets); `--dur-press` 120ms, `--dur-hover` 150ms, `--dur-pop` 180ms / `--dur-pop-out` 120ms, `--dur-toast` 240ms / 180ms, `--dur-modal` 240ms, `--dur-sheet` 320ms.

### Shared primitives

CSS classes in `@layer components` (`src/styles/global.css`) work in both Astro and React; utilities still override them. They have built-in hover states (fine pointers only), press, focus, disabled and busy states, 44px touch targets on coarse pointers, and reduced-motion fallbacks.

| Primitive | Classes | React / Astro | Notes |
|---|---|---|---|
| Button | `btn` + `btn-primary` · `btn-secondary` · `btn-ghost` · `btn-danger`; sizes `btn-sm` · `btn-lg`; `btn-icon`, `btn-block` | `ui/Button.tsx` (`loading`, `icon`, `iconOnly`; `buttonClass()` for links) · `ui/Button.astro` (`href` renders `<a>`) | One primary per view. `loading` sets `aria-busy` + spinner. |
| Field | `field`, `field-label`, `field-hint`, `field-error` | Plain `<input>/<select>/<textarea className="field">` | 16px text on phones (no iOS zoom), 14px from `md`. Invalid via `aria-invalid="true"`. |
| Card | `card`, `card-interactive` | `ui/SectionCard.tsx` | Flat by default; interactive cards lift 2px on hover. |
| Chip | `chip` | — | Selected via `aria-pressed` / `aria-checked` / `aria-current`. |
| Modal / Sheet | `overlay-backdrop` + `overlay-panel` | `ui/ModernModal.tsx` | Bottom sheet under 640px, centred dialog above. |
| Toast | — | `ui/ToastNotification.tsx` | `role="status"`, polite live region. |
| Segmented | — | `ui/SegmentedControl.tsx` | Active segment is a raised surface. |
| Badge | — | `ui/StatusBadge.tsx` | `positive` · `accent` · `info` · `warning` · `neutral`. |

## 1. Color Tokens (`src/styles/global.css`)

### Light Mode (Soft Off-White Desk, Crisp White Surfaces & Emerald Depth)

| Token | Hex | Role |
|---|---|---|
| `--color-desk` | `#F6F7F4` | Soft warm off-white page background & alternating bands |
| `--color-sheet` | `#FFFFFF` | Elevated cards, forms, header plates, drawers, document preview |
| `--color-surface-card` | `#EFF1EC` | Subtle wells, preview mat, nested input chrome |
| `--color-paper` | `#FFFFFF` | Active thumb / paper preview chip |
| `--color-ink-warm` | `#0F172A` | Primary headings & high-contrast ink (`17.1:1` on `#F6F7F4`) |
| `--color-body-warm` | `#475569` | Body copy & secondary labels (`7.3:1` on `#FFFFFF`) |
| `--color-muted-warm` | `#56627A` | Supporting captions & metadata (`6.1:1` on `#FFFFFF`, `5.4:1` on `#EFF1EC`) |
| `--color-hairline-warm` | `#E2E8F0` | Default borders & dividers |
| `--color-hairline-warm-strong` | `#CBD5E1` | Hover borders & stronger dividers |
| `--color-accent` | `#047857` | Primary CTA fill & active UI controls (`5.48:1` with `#FFFFFF`) |
| `--color-accent-hover` | `#065F46` | Primary CTA hover fill |
| `--color-accent-soft` | `#ECFDF5` | Soft emerald section & highlight tint |
| `--color-accent-ink` | `#FFFFFF` | Text/icons on `--color-accent` |
| `--color-accent-deep` | `#064E3B` | Strong deep-green final CTA band (`10.2:1` with `#FFFFFF`) |
| `--color-footer-bg` | `#04382B` | Deep emerald-slate footer surface (`>= 9:1` with `#D1FAE5`) |

### Dark Mode (Layered Midnight Slate — Never Raw Inversion)

| Token | Hex | Role |
|---|---|---|
| `--color-desk-dark` | `#0B0F17` | Base page background |
| `--color-sheet-dark` | `#131A24` | Cards, panels, sticky header plate, drawers |
| `--color-surface-card-dark` | `#1A2331` | Nested input surfaces, control tracks, secondary chips |
| `--color-paper-dark` | `#1E293B` | Active segmented thumb & hover surface |
| `--color-ink-dark` | `#F1F5F9` | Primary headings & ink (`15.6:1` on `#131A24`) |
| `--color-body-dark` | `#94A3B8` | Body copy & labels (`6.4:1` on `#131A24`) |
| `--color-muted-dark` | `#94A3B8` | Readable dark captions (ensures `>= 4.5:1`) |
| `--color-hairline-dark` | `#232D3B` | Default card borders |
| `--color-hairline-dark-soft` | `#283344` | Input & button borders |
| `--color-hairline-dark-faint` | `#1B232E` | Section dividers |
| `--color-hairline-dark-strong` | `#3B495E` | Hover & interactive borders |
| `--color-accent-text-dark` | `#34D399` | Accessible emerald accent text & focus outlines (`9.4:1` on `#131A24`) |
| `--color-accent-soft-dark` | `rgba(16, 185, 129, 0.14)` | Soft emerald highlight tint in dark mode |

### Semantic Status & Viewer Chrome

- **Positive:** `#047857` / `#ECFDF5` (`#A7D7C5` border) light; `#34D399` / `rgba(16, 185, 129, 0.14)` (`#1F4E3D` border) dark.
- **Warning:** `#B45309` / `#FEF3C7` light; `#FBBF24` / `rgba(245, 158, 11, 0.14)` dark.
- **Error:** `#B91C1C` (`--color-error-deep`, `6.4:1` on white) light; `#F87171` (`--color-error-text-dark`) dark.
- **PDF Viewer Modal Chrome:** Dark studio `#0B0F17` / `#131A24` / `#1A2331` framing an isolated white document sheet (`#FFFFFF`, `color-scheme: light`).

## 2. Typography

- **Display / Headings:** `Fraunces Variable` (`--font-serif`), `-0.025em` tracking, `1.08–1.15` line-height, `text-wrap: balance`.
- **UI & Body:** `Geist Variable` (`--font-sans`), `1.5–1.6` body line-height, `text-wrap: pretty`. Mobile form inputs maintain `16px` (`text-base md:text-xs` or `md:text-sm`) to prevent iOS Safari zoom.
- **Data / Codes / Currency:** `Geist Mono Variable` (`--font-mono`) with `tabular-nums` on all prices, tax rates, totals, dates, zoom percentages, and counters.

## 3. Spacing, Radii & Elevation

- **Spacing Scale:** `4px` (`--space-1`), `8px` (`--space-2`), `12px` (`--space-3`), `16px` (`--space-4`), `24px` (`--space-6`), `32px` (`--space-8`), `48px` (`--space-12`).
- **Radii (Hero-aligned crisp geometry):**
  - Small tags & inline menu items: `6px` (`rounded-md`, `--radius-md`)
  - Controls, inputs & primary CTA buttons: `8px` (`rounded-lg`, `--radius-lg` / `--radius-control`)
  - Cards, toolbars, modals & desktop panels: `12px` (`rounded-xl`, `--radius-xl`)
  - Color swatches & tiny status dots only: `9999px` (`rounded-full`)
- **Elevation:** Crisp hairline depth (`1px solid var(--color-hairline-warm)` / `#E2E8F0`) paired with multi-layer neutral slate shadows: `--shadow-whisper`, `--shadow-card` (static white panels & feature cards), `--shadow-card-hover` (clickable cards only), `--shadow-paper` (floating live document sheet), and `--shadow-lift` (modals/overlays). Zero purple gradients, glow blobs, or decorative blur backdrops.

## 4. Motion & Accessibility

- **Timing & Curves:** `--dur-fast` (`150ms`), `--dur-med` (`220ms`), `--ease-ui` (`cubic-bezier(0.23, 1, 0.32, 1)`), `--ease-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`).
- **Rules:** Animate compositor-only properties (`transform`, `opacity`) plus explicit color/border transitions (`transition-colors duration-150`); never `transition: all`; never delay typing or downloading; keep `prefers-reduced-motion: reduce` instant or cross-fade only.
- **Accessibility:** WCAG 2.2 AA (`>= 4.5:1` text, `>= 3:1` focus outlines & controls), `>= 44px` mobile hit targets (`min-h-[44px]`), keyboard navigation (`Tab`, `Escape`, Arrow keys in searchable dropdowns), explicit labels & inline validation.
