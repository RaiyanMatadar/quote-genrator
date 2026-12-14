export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answerText: string;
  answerHtml: string;
}

export const faqs: FaqItem[] = [
  {
    id: 'faq-what-is-quote-generator',
    category: 'Overview',
    question: 'What does Quote Generator Free do?',
    answerText:
      'Quote Generator Free is a free browser-based tool for creating, previewing, printing, and downloading PDF business documents. It supports 11 document types—including invoices, tax invoices, proforma invoices, commercial invoices, quotations, quotes, estimates, receipts, purchase orders, credit notes, and payment reminders—with live financial calculations, country-aware tax presets, custom branding, and an optional digital signature pad.',
    answerHtml:
      '<p><strong>Quote Generator Free</strong> is a free browser-based tool for creating, previewing, printing, and downloading PDF business documents without creating an account.</p><p>It supports <strong>11 document types</strong>—invoices, tax invoices, proforma invoices, commercial invoices, quotations, quotes, estimates, receipts, purchase orders, credit notes, and payment reminders—with live totals, country-aware tax presets, custom logos, and an optional signature pad.</p>'
  },
  {
    id: 'faq-how-to-use',
    category: 'Getting Started',
    question: 'How do I create and download a quote or invoice?',
    answerText:
      '1) Open the dedicated page for the document you need—such as Quote, Quotation, Estimate, Invoice, or Tax Invoice—from Quick Starts or the Document Types menu. 2) Choose your country/tax region, currency, template, and accent color in the toolbar. 3) Enter your business details, upload a logo if needed, and add your client details. 4) Add line items with quantities, units, and rates, then set any discounts, taxes, shipping, or amount paid. 5) Optionally add notes, terms, payment details, and a signature. 6) Review the live preview or Full Viewer and click Download PDF or Print.',
    answerHtml:
      '<p>You can finish a document in a couple of minutes:</p><ol class="list-decimal pl-5 space-y-1 my-2"><li><strong>Open your document builder:</strong> Pick <a href="/quote-generator/" class="underline underline-offset-2 font-medium">Quote</a>, <a href="/invoice-generator/" class="underline underline-offset-2 font-medium">Invoice</a>, or any of the 11 document types from Quick Starts or the <em>Document Types</em> menu.</li><li><strong>Set region &amp; style:</strong> Pick your country/tax region, currency, template, and accent color from the toolbar.</li><li><strong>Add business &amp; client details:</strong> Fill in your details, upload an optional logo, and enter your client’s billing or shipping info.</li><li><strong>Enter line items &amp; totals:</strong> Add items with quantities, units, and rates, plus discounts, tax rows, shipping, late fees, or amounts paid.</li><li><strong>Add notes, payment info &amp; signature:</strong> Include bank or payment link details and an optional typed or drawn signature.</li><li><strong>Download or print:</strong> Check the live preview (or Full Viewer) and click <em>Download PDF</em> or <em>Print</em>.</li></ol>'
  },
  {
    id: 'faq-document-types-and-convert',
    category: 'Document Types',
    question: 'What document types are supported, and can I turn a quote into an invoice?',
    answerText:
      'You can create 11 document types, each with its own dedicated page: Invoice, Tax Invoice, Proforma Invoice, Commercial Invoice (with HS codes and Incoterms), Quotation, Quote, Estimate (with an optional low–high ballpark range), Receipt, Purchase Order, Credit Note, and Payment Reminder. To turn an accepted quote into an invoice or receipt later, open that document generator and load your saved draft from History in the toolbar—your business details, client details, logo, currency, and line items carry over.',
    answerHtml:
      '<p>Each of the <strong>11 document types</strong> has its own dedicated generator: <a href="/invoice-generator/" class="underline underline-offset-2 font-medium">Invoice</a>, <a href="/tax-invoice-generator/" class="underline underline-offset-2 font-medium">Tax Invoice</a>, <a href="/proforma-invoice-generator/" class="underline underline-offset-2 font-medium">Proforma Invoice</a>, <a href="/commercial-invoice-generator/" class="underline underline-offset-2 font-medium">Commercial Invoice</a>, <a href="/quotation-generator/" class="underline underline-offset-2 font-medium">Quotation</a>, <a href="/quote-generator/" class="underline underline-offset-2 font-medium">Quote</a>, <a href="/estimate-generator/" class="underline underline-offset-2 font-medium">Estimate</a>, <a href="/receipt-generator/" class="underline underline-offset-2 font-medium">Receipt</a>, <a href="/purchase-order-generator/" class="underline underline-offset-2 font-medium">Purchase Order</a>, <a href="/credit-note-generator/" class="underline underline-offset-2 font-medium">Credit Note</a>, and <a href="/payment-reminder-generator/" class="underline underline-offset-2 font-medium">Payment Reminder</a>.</p><p>To reuse an accepted quote on an invoice or receipt, open the target generator from the <em>Document Types</em> menu and load your saved draft from <strong>History</strong>—your sender details, client info, logo, currency, and line items carry over automatically.</p>'
  },
  {
    id: 'faq-cost-and-footer',
    category: 'Pricing',
    question: 'Is it really free, and are there any watermarks on the PDF?',
    answerText:
      'Yes, every feature—all 11 document types, 5 templates, logo uploads, tax calculations, JSON backups, and PDF downloads—is free to use with no subscription or document limits. There are no overlay watermarks covering your document content. Downloaded PDFs include only a small bottom footer showing "Quote Generator Free", the page number, and "quotegeneratorfree.com". If you use your browser’s Print dialog to save as PDF, that PDF footer is not added.',
    answerHtml:
      '<p><strong>Yes.</strong> All 11 document types, 5 templates, logo uploads, tax tools, and PDF downloads are completely free with no subscriptions or document limits.</p><p>There are <strong>no overlay watermarks</strong> across your content. Downloaded PDFs include only a small bottom page footer (<em>Quote Generator Free</em>, page number, and <em>quotegeneratorfree.com</em>). If you print or save via your browser’s <em>Print</em> button, that PDF footer is not added.</p>'
  },
  {
    id: 'faq-no-signup-required',
    category: 'Account & Access',
    question: 'Do I need to sign up or create an account?',
    answerText:
      'No. There is no sign-up, login, email verification, or credit card required. You can open the homepage and start creating documents immediately.',
    answerHtml:
      '<p><strong>No.</strong> There is no sign-up, login, or account creation. You can open the editor and start making quotes or invoices right away.</p>'
  },
  {
    id: 'faq-data-privacy-and-analytics',
    category: 'Data Privacy',
    question: 'Where is my data stored, and do you upload my quotes or client details?',
    answerText:
      'Your documents, client details, prices, uploaded logos, and signatures are processed inside your browser and saved locally in your browser’s localStorage—they are never uploaded to our servers. The site does load Google Analytics to measure anonymous aggregate usage statistics (such as page views and counts of PDF downloads, document creations, and logo image formats), never your document text, client names, or amounts.',
    answerHtml:
      '<p>Your quotes, invoices, client names, prices, logos, and signatures stay inside your web browser and are saved locally in your device’s <code>localStorage</code>—nothing is uploaded to a server or stored in a remote database.</p><p>We use <strong>Google Analytics</strong> solely for anonymous aggregate usage statistics (such as page views and counts of document creations or PDF downloads). Your business details, client info, and financial figures are never sent to analytics.</p>'
  },
  {
    id: 'faq-save-drafts-and-backup',
    category: 'Storage & Backups',
    question: 'How do saved drafts work, and how can I move them to another device?',
    answerText:
      'Your active draft saves automatically in your browser as you type, and the History panel stores up to 20 recent drafts on that device. Recent drafts also appear at the top of the home page so you can reopen or duplicate them. Because drafts live only in your current browser, clearing site data or switching devices starts fresh—use "Export backup" in History to save a JSON backup file you can restore later with "Import backup".',
    answerHtml:
      '<p>Your active document auto-saves in your browser as you type, and <strong>History</strong> keeps up to <strong>20 recent drafts</strong> on your device. Recent drafts also appear on the home page so you can reopen them or duplicate your last document.</p><p>Because drafts are stored only in your current browser, open <strong>History → Export backup</strong> to download a JSON file if you want to back up your drafts or move them to another computer or browser using <strong>Import backup</strong>.</p>'
  },
  {
    id: 'faq-downloads-and-paper-sizes',
    category: 'Downloads & Printing',
    question: 'How do PDF downloads, paper sizes, and printing work?',
    answerText:
      'Clicking Download PDF builds a multi-page PDF directly in your browser—calibrated to US Letter or A4 based on your selected country—with automatic page breaks and repeated table headers on longer documents. You can also inspect the document in the Full Viewer (with zoom, drag-to-pan, and keyboard shortcuts) or click Print to print on paper or save via your browser print dialog.',
    answerHtml:
      '<p>Clicking <strong>Download PDF</strong> generates a high-resolution, multi-page PDF directly in your browser. Paper size automatically matches your selected country (<strong>A4</strong> or <strong>US Letter</strong>), and multi-page tables repeat column headers cleanly across page breaks.</p><p>You can also open the <strong>Full Viewer</strong> to zoom and pan before exporting, or use the <strong>Print</strong> button to print directly or save a PDF through your browser’s print dialog.</p>'
  },
  {
    id: 'faq-supported-countries-and-taxes',
    category: 'Countries & Taxes',
    question: 'Which countries and tax systems are supported?',
    answerText:
      'The country picker covers 250 countries and territories plus a Generic/Other option. 44 countries and territories (including all 27 EU member states, the UK, Canada, India, Australia, New Zealand, Singapore, UAE, Saudi Arabia, South Africa, Switzerland, and Norway) have verified tax presets and checklists; 79 more (including US states’ base sales tax rates) include regional tax system info; and the rest support manual tax names and rates. Country features include India CGST/SGST vs. IGST and HSN/SAC fields, EU B2B reverse charge, Canadian provincial GST/HST/PST/QST, withholding/TDS, tax-inclusive or tax-exclusive mode, and per-line or per-invoice rounding. Tax rules and rates are provided as guidance only—please confirm exact rates and local compliance requirements with a qualified tax professional.',
    answerHtml:
      '<p>You can choose from <strong>250 countries and territories</strong> (plus a Generic/Other option). Selecting a country sets local defaults for currency, paper size (A4 or US Letter), date format, tax ID labels, and payment routing fields:</p><ul class="list-disc pl-5 space-y-1 my-2"><li><strong>44 verified tax profiles:</strong> Including all 27 EU member states (with intra-EU B2B reverse charge), UK, Canada (provincial GST/HST/PST/QST), India (CGST+SGST vs. IGST, HSN/SAC, and TDS), Australia, New Zealand, Singapore, UAE, Saudi Arabia, South Africa, Switzerland, and Norway.</li><li><strong>79 additional profiles:</strong> Including all 50 US states + DC (state base sales tax rates only—city/county taxes must be added manually) and major VAT/GST regions.</li><li><strong>Manual fallback for all other regions:</strong> Enter any custom tax name and rate row, switch between tax-exclusive and tax-inclusive pricing, and choose per-line or per-invoice rounding.</li></ul><p class="text-xs opacity-90"><em>Note: Tax presets and compliance checklists are for guidance only and are not tax or legal advice. Always verify rates and statutory invoice rules with a tax professional or local tax authority.</em></p>'
  },
  {
    id: 'faq-currencies-and-languages',
    category: 'International',
    question: 'What currencies and languages does it support?',
    answerText:
      'You can format amounts in 156 world currencies (including USD, EUR, GBP, CAD, AUD, INR, JPY, AED, SAR, CHF, SGD, and more) using a searchable currency selector. Both the website interface and your PDF document labels support 12 languages: English, Spanish, French, German, Portuguese, Italian, Dutch, Polish, Arabic (with full right-to-left layout), Hindi, Japanese, and Simplified Chinese. You can set the PDF language independently from the website language.',
    answerHtml:
      '<p>The currency selector includes <strong>156 world currencies</strong> with automatic symbol and decimal formatting.</p><p>Both the interface and your generated PDF labels support <strong>12 languages</strong>: English, Spanish, French, German, Portuguese, Italian, Dutch, Polish, Arabic (with right-to-left layout), Hindi, Japanese, and Simplified Chinese—and you can choose the <strong>PDF language</strong> separately from the site language inside the editor.</p>'
  },
  {
    id: 'faq-branding-templates-signatures',
    category: 'Customization',
    question: 'Can I add my logo, change templates, and include a signature?',
    answerText:
      'Yes. You can switch between 5 document templates (Modern Minimalist, Executive Corporate, Creative Studio, Nordic Clean, and Compact Tech), pick from 7 accent colors, and upload a company logo in PNG, JPG, SVG, WebP, or GIF format (up to 8 MB) with adjustable size (60px–220px) and left, center, or right alignment. You can also turn on the built-in Digital Signature Pad to type a signatory name or draw a signature with mouse or touch, along with signer title, date, and acceptance wording.',
    answerHtml:
      '<p><strong>Yes.</strong> You can customize every document with:</p><ul class="list-disc pl-5 space-y-1 my-2"><li><strong>5 templates &amp; 7 accent colors:</strong> Switch anytime between Modern Minimalist, Executive Corporate, Creative Studio, Nordic Clean, and Compact Tech.</li><li><strong>Logo upload:</strong> Add a PNG, JPG, SVG, WebP, or GIF logo (up to 8 MB) and adjust its width and alignment.</li><li><strong>Digital Signature Pad:</strong> Toggle the signature block on or off, draw with a mouse or finger, or type an authorized name with title, date, and acceptance text.</li></ul>'
  },
  {
    id: 'faq-discounts-and-payment-fields',
    category: 'Calculations & Billing',
    question: 'Can I add discounts, shipping, deposits, and payment links?',
    answerText:
      'Yes. You can apply a percentage or fixed-amount discount, mark individual line items as taxable or tax-exempt, add multiple tax rows, add shipping and (on invoices and reminders) late fees, and record any deposit or amount already paid so Balance Due and the Paid / Partially Paid / Unpaid badge update automatically. On invoices and related payment documents, you can also enter bank transfer details (including IBAN/SWIFT or local routing/IFSC/UPI/Interac/Zelle fields) and paste an online payment link.',
    answerHtml:
      '<p><strong>Yes.</strong> The editor calculates subtotals, percentage or fixed discounts, per-item taxability, multiple tax rows, shipping, late fees, and withholding/TDS in real time.</p><p>On invoices, receipts, proforma invoices, and payment reminders, you can enter an <strong>Amount Paid</strong> to calculate <strong>Balance Due</strong> and display an automatic <em>Paid</em>, <em>Partially Paid</em>, or <em>Unpaid</em> badge, plus include bank details and a payment link.</p>'
  },
  {
    id: 'faq-limitations',
    category: 'Limitations',
    question: 'What are the current limitations I should know about?',
    answerText:
      'Because the app runs entirely in your browser with no user accounts, there are a few practical limits: 1) No automatic cloud sync—drafts stay in the browser you used unless you export and import a JSON backup, and History keeps up to 20 drafts. 2) No built-in email sending or payment processing—you download or print the PDF to send it yourself, and payment links are plain URLs you paste. 3) Downloaded PDFs are high-resolution image-based PDFs (use your browser Print → Save as PDF if you need selectable text). 4) Regional tax rules are guidance only; in countries with mandatory government e-invoicing portals (such as India IRN/QR or Saudi ZATCA), a PDF alone may not replace an official e-invoice. Check with a tax professional for legal compliance.',
    answerHtml:
      '<p>Because Quote Generator Free runs locally in your browser without accounts or servers, keep these limits in mind:</p><ul class="list-disc pl-5 space-y-1 my-2"><li><strong>Local storage only:</strong> There is no automatic cloud sync across devices, and History keeps up to 20 drafts per browser. Clearing browser data removes local drafts unless you save a JSON backup.</li><li><strong>Manual sending &amp; payments:</strong> The tool creates PDFs—it does not email clients for you or process payments (payment links are URLs you paste into your invoice).</li><li><strong>PDF text vs. image:</strong> The <em>Download PDF</em> button exports a high-resolution image-based PDF; if you want selectable text in your PDF, use the <em>Print</em> button and choose your browser’s “Save as PDF”.</li><li><strong>E-invoicing &amp; local tax rules:</strong> In regions with mandatory government e-invoicing (such as India IRN or Saudi ZATCA) or local US city/county sales taxes, a PDF alone may not meet statutory requirements. Always verify with a tax professional.</li></ul>'
  },
  {
    id: 'faq-mobile-phone-support',
    category: 'Devices',
    question: 'Does it work on a phone or tablet?',
    answerText:
      'Yes. The editor and preview adapt to mobile and tablet screens with separate Edit and Preview tabs, a bottom action bar, touch-friendly signature drawing, and full-screen pinch/zoom PDF viewing.',
    answerHtml:
      '<p><strong>Yes.</strong> On phones and tablets, the workspace switches to dedicated <em>Edit</em> and <em>Preview</em> tabs with a bottom bar for quick previewing and PDF downloads, plus touch support on the signature pad.</p>'
  }
];
