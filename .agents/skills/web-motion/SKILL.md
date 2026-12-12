---
name: web-motion
description: "Use whenever adding, modifying, debugging, or auditing web animations, CSS transitions, keyframes, modals/drawers/toast entrances, hover/press feedback, easing curves, animation durations, `prefers-reduced-motion`, or fixing janky, stuttering, or dropped-frame motion in `.astro`, `.tsx`, or `.css` files."
---

# Web Motion & Performance

Build purposeful, interruptible web animations that stay inside the frame budget (`16.7ms` at 60Hz, `8ms` at 120Hz) and reuse this repo's tokens in [src/styles/global.css](../../../src/styles/global.css).

## Hard Rules

1. **Gate every animation first.** Keyboard shortcuts and 100+/day actions get **no animation**. High-frequency hovers get near-imperceptible feedback (`150ms` or nothing). Reserve noticeable entrances/celebrations for occasional overlays (`ModernModal`, `ToastNotification`, `PdfViewerModal`) and rare moments (download confetti).
2. **Name the purpose:** Feedback, Spatial consistency, State indication, Preventing a jarring change, or Explanation. If you cannot name it, do not animate.
3. **Cheapest tool that works:** CSS transition (state toggles, hover/press) → CSS `@starting-style` → CSS `@keyframes` (compositor-safe predetermined enters like `.ui-panel-enter`) → WAAPI (`element.animate()`). Do not add JS animation libraries for fades/slides.
4. **Composite-only properties:** Animate **`transform` and `opacity`** only (`clip-path` and small `filter: blur(<20px)` only when justified; `height` only for accordions). Never animate `width`, `height`, `top`, `left`, `margin`, or `padding`.
5. **Never `transition: all`.** Always list exact properties (e.g., `transition-[background-color,transform]`).
6. **Never `scale(0)` entrances.** Start from `scale(0.95–0.98)` + `opacity: 0`.
7. **Extend project tokens—do not fork them:**
   - `--ease-ui: cubic-bezier(0.23, 1, 0.32, 1)`
   - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`
   - `--ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1)`
   - `--dur-fast: 150ms`, `--dur-med: 250ms`, `--dur-slow: 500ms`
8. **Ship `prefers-reduced-motion` and pointer gating with every animation.**

## Curves, Duration & Interruption

- **Never `ease-in` on UI.** Use `ease-out` (`var(--ease-ui)`) for enters/exits, `ease-in-out` for on-screen movement, and keep UI transitions under `300ms` (`100–160ms` press feedback, `125–200ms` tooltips/popovers, `150–250ms` dropdowns, `200–300ms` modals/toasts).
- **Transitions over keyframes for rapid triggers:** Toasts, toggles, and dropdowns should retarget smoothly if triggered twice.
- **Popovers vs modals:** Origin-aware `transform-origin` for trigger-anchored menus/popovers; modals stay centered.
- **Reduced motion:** Replace transform/scale travel with gentler opacity fades (`@media (prefers-reduced-motion: reduce)`), and disable decorative pulses/confetti.
- **Touch hover gating:** Gate hover motion with `@media (hover: hover) and (pointer: fine)` (Tailwind v4 `hover:` does this automatically).

## Frame-Budget Debugging (When Motion Drops Frames)

Work down this order and name the cause before editing:
1. **Expensive property?** Swap `width`/`height`/`top`/`left`/`box-shadow` for `transform`/`opacity`/`filter: drop-shadow()`.
2. **Main thread busy during hydration/navigation?** Move JS-driven animation to CSS or WAAPI.
3. **React re-rendering every frame?** Never call `setState` in `rAF`, `pointermove`, `scroll`, or drag handlers—mutate `ref.current.style.transform` directly (see `usePanZoomViewport.ts`).
4. **Inherited CSS variable animated on parent?** Set `transform` directly on the moving element so descendants don't recalculate styles.
5. **Blur over `20px`?** Keep animated `blur()` small (`2–12px`).
6. **1px handoff jitter?** Add `will-change: transform` only to the specific element after observing the shift.

## Recipes

Load [references/recipes.md](./references/recipes.md) for ready-to-adapt CSS/React patterns (button press, dropdown, tooltip, modal, drawer, toast, accordion, stagger, hold-to-confirm, tab indicator, scroll reveal).
