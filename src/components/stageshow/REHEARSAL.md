# StageShow Hero Rehearsal (`HeroStageDemo`)

- **Component:** `src/components/stageshow/HeroStageDemo.tsx`
- **Stylesheet:** `src/components/stageshow/hero-stage.css`
- **Host Section:** `src/components/landing/Hero.astro`
- **Design Size:** `720 × 340` (wide, `1:1` at `1280px+` inside `xl:grid-cols-[minmax(0,1fr)_720px]`) and `358 × 340` (`compact` below `560px`, `1:1` at `390px` viewport).
- **Theme & Palette:** Light editorial ground (`#FAFAF7`), surface (`#FFFFFF`), neutral border (`#E5E7EB`), primary text (`#0F172A`), secondary text (`#475569`), single emerald accent (`#047857`, soft tint `#ECFDF5`) reserved for active state, hero primary CTA, and total figure.

## Beat Story (`POSTER` = Beat 4 settled payoff)

1. `quote`: Cursor clicks `Quote` in the top segmented control (`data-target="seg-quote"`); document badge rolls `INVOICE` -> `QUOTE`.
2. `country`: Cursor opens country selector (`data-target="country"`) and picks `United Kingdom` (`data-target="opt-uk"`); currency rolls `$` -> `£` and tax rule updates from `Sales Tax (0%)` to `VAT (20%)` (`£240.00` tax, `£1,440.00` total) per `src/data/countries/profiles/GB.ts`.
3. `item`: Cursor clicks `Add item` (`data-target="add-item"`); `Brand guidelines` (`£400.00`) drops in via `Collapse`, and `Subtotal` (`£1,600.00`), `VAT (20%)` (`£320.00`), and `Total` (`£1,920.00`) count up smoothly.
4. `pdf`: Cursor clicks `Download PDF` (`data-target="download"`); finished `QUOTE` (`quote-uk.pdf`) sheet slides into view (`will-change: transform`), settling at `POSTER`.
5. Loop reset: After a `2000ms` payoff hold, cursor clicks the sheet close control (`data-target="close-pdf"`), returns to `INITIAL`, and parks cleanly before wrapping.

## Verification Gates Passed

- `layout.mjs http://localhost:4321/?type=quote --select "#hero-section" --width 1280 --strict` -> `layout: no-issues-detected` (`1280px` desktop: `720 × 340`, `scale: 1`).
- `layout.mjs http://localhost:4321/?type=quote --select "#hero-section" --width 390 --strict` -> `layout: no-issues-detected` (`390px` mobile: `358 × 340`, `scale: 1`).
- `film.mjs --select "#hero-section .ss-fit" --reduced --still` (wide & `390px`) -> `film: no-issues-detected`; reduced-motion renders settled `POSTER` frame immediately with zero overlap.
- `film.mjs --select "#hero-section .ss-fit" --every 400 --count 24 --gate` (wide) -> `rehearsal passed`.
- `film.mjs --select "#hero-section .ss-fit" --states --states-for 10500 --gate` (wide & `390px`) -> `rehearsal passed`.
- `film.mjs --select "#hero-section .ss-fit" --width 390 --every 500 --count 16 --gate` (`390px`) -> `rehearsal passed`; contact sheet visually confirmed single-line country popover items and unobscured cursor rest position.
