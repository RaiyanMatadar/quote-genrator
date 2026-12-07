# i18n, theme, and contact

i18n, theme, and contact lets a user switch the website interface across 12 languages (including Arabic RTL) without altering quotation content, toggle light/dark mode persistently, and submit feedback via `/contact/`.

## Sub-features

- `i18n-switch-sync` updates `document.documentElement.lang`, header/landing `data-i18n` elements, and React `Toolbar` / `QuoteEditor` UI strings in sync.
- `i18n-rtl-isolation` sets `dir="rtl"` when `ar` (Arabic) is selected while keeping user-entered quote fields and line-item descriptions untranslated.
- `theme-toggle` toggles the `.dark` class on `<html>` and persists preference across page reloads.
- `contact-form` validates required fields on `/contact/` and shows `#contact-success-alert` upon submission.

## How to get to it (user POV)

- Change the language selector in the header (`#global-lang-select`) or in the app toolbar (`Site Language`).
- Click the sun/moon `Toggle theme` button in the header.
- Navigate to `/contact/`, complete `Your Name`, `Your Email`, `Topic / Category`, and `Your Message`, and click `Send Message`.

## Driving it with verify.mjs

Preconditions:

- `verify.mjs doctor` reports `healthy: true`.
- Browser is at `/` and hydrated (`verify.mjs browser wait-hydrated`).

- **Enter custom quote text before switching language.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser fill --role textbox --name "Item 1 description" --value "Custom Untouched Item"`.
- **Switch site language to Arabic (`ar`).** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser select --selector "#global-lang-select" --value "ar"`. Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser eval --expr "({ lang: document.documentElement.lang, dir: document.documentElement.dir, itemDesc: document.querySelector('#quotation-print-target')?.innerText.includes('Custom Untouched Item') })"` and confirm `lang: "ar"`, `dir: "rtl"`, and `itemDesc: true`.
- **Switch back to English (`en`) and toggle theme.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser select --selector "#global-lang-select" --value "en"` and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser click --role button --name "Toggle theme"`. Record `document.documentElement.classList.contains('dark')`, reload `/` (`verify.mjs browser goto /`), and confirm the dark-mode state persisted.
- **Test `/contact/` form.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser goto /contact/`, fill `#contact-name` (`"Test User"`), `#contact-email` (`"test@example.com"`), `#contact-message` (`"Verification check"`), and click `#contact-submit-btn`. Verify `#contact-success-alert` is no longer hidden (`!document.querySelector('#contact-success-alert').classList.contains('hidden')`).
- **Capture proof and check errors.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser snapshot --path i18n-contact/contact.aria.txt`, `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser screenshot --path i18n-contact/contact.png`, and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser errors --strict`.

## Gotchas

- Header renders multiple `.global-lang-select` elements (`#global-lang-select` on desktop `lg+`, `#global-lang-select-tablet` on tablet, and a third in `#mobile-menu`); target `#global-lang-select` explicitly at desktop width (`1440x900`).
- Submitting `/contact/` sets `window.location.href = mailto:...`; in headless Chrome without an OS mail handler, `#contact-success-alert` still displays without throwing a JS exception, and the form resets after `3000ms`.
- Remember to reset `site_language` back to `en` if continuing other English-label feature recipes in the same browser session.
