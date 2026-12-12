---
name: mobile-native
description: "Use whenever building, styling, or reviewing mobile/responsive web UI (`375px`, touch targets, mobile Safari/Chrome), sticky bottom bars, full-screen overlays/sheets, carousels, viewport heights (`100dvh`/`100svh`), iOS input zoom, safe-area insets (`env(safe-area-inset-*)`), tap delays, or `@media (hover: hover)` rules in `.astro`, `.tsx`, or `.css` files."
---

# Mobile-Native Web Polish

Eliminate the browser tells that make a web app feel like a desktop site squeezed onto a phone. For motion curves/durations use `web-motion`.

## Hard Rules

1. **Media queries over device sniffing.** Use `(hover: hover)`, `(pointer: fine)`, `env()`, and `dvh`/`svh`—never branch on user-agent strings or width to guess touch capability.
2. **Touch and pointer coexist.** Gate hover styles by capability without breaking hybrid touch+trackpad devices.
3. **Never disable zoom.** `user-scalable=no` and `maximum-scale=1` fail WCAG 1.4.4. Fix iOS auto-zoom by keeping inputs at `16px` minimum on coarse/small viewports.
4. **Be honest about hardware limits.** Sticky hover, rubber-banding, safe areas, and software keyboard resizing only reproduce fully on real iOS/Android hardware, not desktop emulation.

## Symptom → Solution Quick Table

| Problem | Fix |
|---|---|
| Hover state sticks after tap | Gate hover under `@media (hover: hover) and (pointer: fine)` (Tailwind v4 `hover:` compiles to `@media (hover: hover)`) |
| Gray/blue flash on tap | Set `-webkit-tap-highlight-color: transparent` on interactive controls and pair with explicit `:active` feedback (`active:scale-[0.97]`) |
| Wrong height around browser URL bar | Use `100dvh` for app shells/modals/sheets; `100svh` for marketing heroes (avoids mid-scroll shift) |
| iOS Safari zooms on input focus | Ensure `input, textarea, select` are at least `16px` (`text-base sm:text-xs`) on mobile/coarse pointers |
| 300ms tap lag | Set `touch-action: manipulation` on `button, a, [role="button"], summary` + immediate `:active` / `pointerdown` state |
| Pull-to-refresh or page behind overlay scrolls | `overscroll-behavior: none` on `html, body` (only if pull-to-refresh isn't wanted) and `overscroll-behavior: contain` on scrollable modals/drawers |
| Content clipped by notch / home indicator | `<meta name="viewport" content="..., viewport-fit=cover">` + `env(safe-area-inset-*, 0px)` padding on fixed headers, bottom bars, toasts |
| Long-press selects button/tab text | `user-select: none; -webkit-user-select: none; -webkit-touch-callout: none` on controls only (never on `body`) |
| Horizontal carousel fights vertical scroll | `touch-action: pan-y` on horizontal tracks (or native `scroll-snap-type: x mandatory`); `touch-action: none` only on full custom gesture canvases (signature pad, pan/zoom viewer) |
| Browser chrome/status bar mismatches theme | Separate `<meta name="theme-color" media="(prefers-color-scheme: ...)">` tags synced with header background |

## Never Ship

- `user-scalable=no` or `maximum-scale=1`
- Plain-CSS `:hover` animations without `@media (hover: hover) and (pointer: fine)`
- `100vh` on full-screen overlays or bottom-pinned bars (`100dvh` instead)
- `touchmove` + `preventDefault()` to block overscroll (`overscroll-behavior: contain` instead)
- `user-select: none` on `body` or readable document content
- `env(safe-area-inset-*)` without `viewport-fit=cover` in `Layout.astro`

## Verification Note

Code fixes can be verified statically and via `verify-quote-generator` at `375px`; always note which touch/keyboard behaviors require confirmation on real iOS/Android hardware.
