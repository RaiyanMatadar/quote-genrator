# Draft history and reset

Draft history and reset lets a user start a fresh quotation or invoice via a confirmation dialog (automatically archiving the current draft to history), browse saved drafts in the History modal, restore an earlier draft, and delete entries from history.

## Sub-features

- `history-new-modal` opens the confirmation modal from `New`, archives the active draft into `quote_history_list`, and resets fields.
- `history-drawer-list` opens `Saved Quotation Drafts` / `Saved Invoice Drafts` showing saved cards and the `Active` badge on the current draft.
- `history-restore` restores a previously saved draft and loads its client name, line items, and quote number into the editor and preview.
- `history-delete` removes a selected draft from `quote_history_list` and updates the modal list immediately.

## How to get to it (user POV)

- Click `New` in the top `Toolbar`, then choose `Create New Quotation` (or `Create New Invoice`) or `Keep Editing`.
- Click `History` in the top `Toolbar` to inspect, open, or delete saved drafts.

## Driving it with verify.mjs

Preconditions:

- `verify.mjs doctor` reports `healthy: true`.
- Browser is at `/` and hydrated (`verify.mjs browser wait-hydrated`).

- **Seed a distinguishable first draft.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser fill --role textbox --name "Client or Company Name" --value "First Saved Client"` and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser fill --selector "#doc-number" --value "QUO-2026-101"`.
- **Start a new draft via modal.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser click --role button --name "New"`. Verify `Start a new quotation?` modal opens; click `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser click --role button --name "Create New Quotation"`. Verify toast `Created new quotation draft` and `#doc-number` changes to a new generated number.
- **Open History and verify saved card.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser click --role button --name "History"`. Verify `First Saved Client` and `QUO-2026-101` appear in the modal. Capture `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser snapshot --path history/modal.aria.txt` and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser screenshot --path history/modal.png`.
- **Restore the first draft.** Click the card containing `QUO-2026-101` (e.g., `verify.mjs browser click --selector "div.cursor-pointer"` or matching text via `eval`/click). Verify `Restored draft QUO-2026-101` toast appears and `#quotation-print-target` displays `First Saved Client`.
- **Delete draft and check errors.** Reopen `History`, click `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser click --role button --name "Delete"`, verify `Quotation draft removed from history` toast appears, close modal (`--role button --name "Close"`), and run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser errors --strict`.

## Gotchas

- `New` confirmation button text depends on document mode: `Create New Quotation` in Quotation mode, `Create New Invoice` in Invoice mode.
- Clicking `Delete` inside a History card uses `e.stopPropagation()` so it deletes without restoring; clicking anywhere else on the card restores the draft and closes the modal.
- `History` list reads `quote_history_list` from `localStorage` when opened; always verify persistence across a reload if testing storage structure changes.
