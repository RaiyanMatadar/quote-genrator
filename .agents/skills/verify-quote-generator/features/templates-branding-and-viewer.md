# Templates, branding, and PDF viewer

Templates, branding, and PDF viewer lets a user switch between the 5 quotation templates, pick an accent color, change currency, open the dedicated Full Viewer modal, and trigger a PDF download without rendering errors.

## Sub-features

- `branding-templates` switches across `minimalist`, `corporate`, `creative`, `nordic`, and `compact` templates inside `#quotation-print-target`.
- `branding-accent-currency` applies accent colors (`#171717`, `#0070f3`, `#10b981`, `#6366f1`, `#7928ca`, `#f43f5e`, `#f59e0b`) and reformats currency values (`USD`, `EUR`, `GBP`, etc.).
- `viewer-modal` opens `PdfViewerModal`, supports zoom/fit controls, and closes cleanly.
- `pdf-export` runs `html2canvas-pro` + `jsPDF` (`Download PDF`) without `oklch` color parsing crashes or uncaught exceptions.

## How to get to it (user POV)

- Select a template or currency from the top `Toolbar` dropdowns (`Template`, `Currency`), or click one of the 7 accent color buttons.
- Click `Full Viewer` in the `Live PDF Preview` header (or click directly on the scaled A4 preview sheet).
- Click `Download PDF` in the top `Toolbar` or inside the Full Viewer modal.

## Driving it with verify.mjs

Preconditions:

- `verify.mjs doctor` reports `healthy: true`.
- Browser is at `/` and hydrated (`verify.mjs browser wait-hydrated`).

- **Switch template to Executive Corporate and Compact Tech.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser select --label "Template" --value "corporate"`, then `--value "compact"`. Confirm the preview updates without console errors.
- **Select accent color and currency.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser click --role button --name "Vercel Blue"` and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser select --label "Currency" --value "EUR"`. Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser text --selector "#quotation-print-target"` and verify `€` formatting appears.
- **Open Full Viewer modal.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser click --role button --name "Full Viewer"`. Confirm the modal renders above the page, then capture `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser screenshot --path viewer/full-viewer.png` and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser snapshot --path viewer/full-viewer.aria.txt`.
- **Close Full Viewer and trigger PDF export.** Close the modal (`Escape` or close button via `verify.mjs browser press --key "Escape"` or clicking the close button), then run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser click --role button --name "Download PDF"`. Wait `1500ms` and run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser text --selector "body"` to confirm `PDF downloaded successfully!` toast appears and `verify.mjs browser errors --strict` reports zero errors.

## Gotchas

- Tailwind CSS v4 uses `oklch(...)` colors; `pdfExporter.ts` relies on `html2canvas-pro` and offscreen color normalization. Any CSS/template change must be checked with an actual `Download PDF` click to ensure no `oklch` runtime error occurs.
- `Download PDF` saves the current document into `quote_history_list` (`saveToHistory(quote)`) before generating the PDF.
- Template IDs in `<select aria-label="Template">` are `minimalist`, `corporate`, `creative`, `nordic`, and `compact`.
