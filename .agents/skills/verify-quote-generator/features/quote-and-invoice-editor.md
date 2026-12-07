# Quote and invoice editor

Quote and invoice editor lets a user switch between Quotation and Invoice modes, edit metadata, From/To details, line items, discounts, and taxes, see those updates mirrored immediately in the live A4 preview, and retain the draft across page reloads.

## Sub-features

- `editor-mode-switch` switches between `Quotation` and `Invoice`, exposing invoice-only fields (`Deposit Paid`, `Bank Name`, `Payment Link`, `Payment Status`).
- `editor-metadata-parties` updates document title, quote/invoice number, business name, and client name in both form and `#quotation-print-target`.
- `editor-line-items` adds, duplicates, and deletes line items while recalculating line amounts and subtotal.
- `editor-financials` applies percentage or fixed discounts, tax rows, and per-item `isTaxable` flags accurately.
- `editor-autosave` persists edits to `localStorage` (`quote_current_draft`) after the 400ms debounce so reloads restore the draft.

## How to get to it (user POV)

- Open `/` and scroll to `#editor` (or click `Create Quote / Invoice` in the header).
- Toggle `Quotation` / `Invoice` in the `Document Type` radio group.
- Edit fields inside `QUOTATION FORM EDITOR` / `INVOICE FORM EDITOR` and inspect the adjacent `Live PDF Preview` (`#quotation-print-target`).

## Driving it with verify.mjs

Preconditions:

- `verify.mjs doctor` reports `healthy: true`.
- Browser is at `/` and hydrated (`verify.mjs browser goto /` then `verify.mjs browser wait-hydrated`).

- **Update document title and number.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser fill --selector "#doc-title" --value "PROPOSAL-VERIFY"` and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser fill --selector "#doc-number" --value "QUO-2026-999"`. `#quotation-print-target` displays `PROPOSAL-VERIFY` and `QUO-2026-999`.
- **Update client name.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser fill --role textbox --name "Client or Company Name" --value "Acme Verification Co"`. `#quotation-print-target` shows `Acme Verification Co`.
- **Edit first line item and verify math.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser fill --role textbox --name "Item 1 description" --value "Astro Audit"` and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser fill --role spinbutton --name "Item 1 Qty" --value "2"` and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser fill --role spinbutton --name "Item 1 Rate" --value "250"`. Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser text --selector "#quotation-print-target"`; the preview shows `Astro Audit` and `$500.00` (or the active currency equivalent).
- **Add and duplicate line items.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser click --role button --name "Add Item"` and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser click --role button --name "Duplicate item 1"`. Starting from the 3 default seeded items, line items header updates to `Line Items (5)`.
- **Switch to Invoice mode.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser click --role radio --name "Invoice"`. The editor header switches to `INVOICE FORM EDITOR`, and `#amount-paid`, `#bank-name`, and `#payment-link` become visible.
- **Verify debounced auto-save across reload.** Wait 600ms, reload with `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser goto /`, then `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser wait-hydrated`. Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser text --selector "#quotation-print-target"`; `Acme Verification Co` and `Astro Audit` remain rendered.
- **Capture proof and check errors.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser snapshot --path editor/after.aria.txt`, `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser screenshot --path editor/after.png`, and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser errors --strict`.

## Gotchas

- `QuoteApp` uses `client:idle`; always run `wait-hydrated` before interacting so React event listeners are attached.
- Auto-save to `quote_current_draft` is debounced by `400ms` (`QuoteApp.tsx`); wait at least `500ms` after the final input before reloading to test persistence.
- On mobile viewports (`< lg`), `QuoteEditor` and `QuotePreview` are behind `Edit Quotation` / `Live PDF Preview` tabs (`lg:hidden`); desktop (`1440x900`) shows both panes side by side.
- Deleting the last remaining line item clears its fields rather than leaving zero rows (`LineItemsEditor.tsx`).
