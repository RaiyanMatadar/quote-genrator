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
    question: 'What is an online quote and invoice generator and how does it work?',
    answerText:
      'An online quote and invoice generator is a web-based business tool that lets freelancers, contractors, agencies, and small businesses create, calculate, and export professional quotes, estimates, and invoices. You choose Quotation or Invoice at the top of the editor, fill in your company details, client information, line items, taxes, and discounts, and the generator computes subtotals, taxes, and balance due in real time to produce an instant print-ready PDF.',
    answerHtml:
      '<p>An <strong>online quote and invoice generator</strong> is a web-based tool that lets freelancers, contractors, agencies, and small businesses create, calculate, and export professional quotes, estimates, and invoices.</p><p>Simply choose <strong>Quotation</strong> or <strong>Invoice</strong> at the top of the editor, enter your company and client details, list your items, and set taxes or discounts. The generator calculates subtotals, taxes, and balance due in real time, producing an instant print-ready PDF in your browser.</p>'
  },
  {
    id: 'faq-create-quote-free',
    category: 'Getting Started',
    question: 'How do I create a professional quote or invoice for free?',
    answerText:
      'Creating a quote or invoice on Quote Generator Free takes under two minutes: 1) Select Quotation or Invoice at the top of the editor. 2) Fill in your business details and upload your company logo. 3) Enter client billing and optional shipping details. 4) Add line items with descriptions, quantities, units, and rates. 5) Configure tax rates (VAT, GST, Sales Tax), discounts, and for invoices add a due date, amount paid, bank details, or payment link. 6) Choose one of 5 designer templates and click "Download PDF" or "Print".',
    answerHtml:
      '<p>Creating a professional quote or invoice is completely free and takes under two minutes:</p><ol class="list-decimal pl-5 space-y-1 my-2"><li><strong>Choose Document Type:</strong> Select <em>Quotation</em> or <em>Invoice</em> at the top of the editor.</li><li><strong>Business Profile:</strong> Enter your company details, contact info, and upload your logo.</li><li><strong>Client Information:</strong> Add your client’s name, billing address, and optional shipping location.</li><li><strong>Line Items:</strong> Itemize your services or products with descriptions, quantities, units, and rates.</li><li><strong>Taxes, Discounts &amp; Payment:</strong> Set VAT/GST/sales tax, apply discounts, and for invoices add a due date, amount paid, bank details, or a payment link.</li><li><strong>Branding &amp; Export:</strong> Pick from 5 designer templates and click <em>Download PDF</em> or <em>Print</em> immediately.</li></ol>'
  },
  {
    id: 'faq-is-invoice-generator-free',
    category: 'Pricing',
    question: 'Is the invoice generator really free without overlay watermarks?',
    answerText:
      'Yes. Both the quote generator and the free invoice generator are 100% free to use with no subscriptions, no usage limits, no sign-up, and no overlay watermarks blocking your document content. Downloaded PDFs include only a small bottom page footer ("Quote Generator Free", page number, and "quotegeneratorfree.com").',
    answerHtml:
      '<p><strong>Yes.</strong> Both the quote generator and our <strong>free invoice generator</strong> are 100% free to use with no monthly plans, no document limits, no sign-up required, and <strong>no overlay watermarks</strong> blocking your document content. Downloaded PDFs include only a small bottom page footer (<em>Quote Generator Free</em>, page number, and <em>quotegeneratorfree.com</em>).</p>'
  },
  {
    id: 'faq-quote-vs-estimate-vs-invoice',
    category: 'Overview',
    question: 'What is the difference between a quote, an estimate, and an invoice?',
    answerText:
      'While all three are essential commercial documents, they serve different stages of a job: 1) An Estimate is a preliminary approximation of project costs that may adjust if scope changes. 2) A Quotation (Quote) is a formal price offer sent before work starts for the client to accept within a validity window. 3) An Invoice is a formal request for payment issued after work or delivery, including a due date, amount paid, balance due, and payment details. You can switch between Quotation and Invoice at the top of the editor and customize the document title.',
    answerHtml:
      '<p>Although related, these documents fulfill distinct roles in your workflow:</p><ul class="list-disc pl-5 space-y-1 my-2"><li><strong>Estimate:</strong> A preliminary cost projection subject to scope changes before work begins.</li><li><strong>Quotation (Quote):</strong> A formal price offer sent before the job starts, typically paired with a <em>Valid Until</em> date and client acceptance signature.</li><li><strong>Invoice:</strong> A formal request for payment issued for completed work or milestones, featuring a <em>Due Date</em>, <em>Bill To</em> details, amount paid, balance due, and payment instructions.</li></ul><p>With Quote Generator Free, you can switch between <em>Quotation</em> and <em>Invoice</em> at the top of the editor and customize the document title (such as Quote, Estimate, or Invoice) in seconds.</p>'
  },
  {
    id: 'faq-convert-quote-to-invoice',
    category: 'Billing',
    question: 'Can I turn a quote into an invoice without retyping everything?',
    answerText:
      'Yes. Converting an approved quotation into an invoice takes one click. Switch the Document Type selector at the top of the editor from Quotation to Invoice: your line items, pricing, client details, logo, and tax calculations stay intact, while the document title updates to INVOICE, default QUO- numbers swap to INV-, Valid Until switches to Due Date, Quote To switches to Bill To, and invoice payment fields (amount paid, balance due, bank details, payment link) appear automatically.',
    answerHtml:
      '<p><strong>Yes.</strong> Turning an approved quote into an invoice takes a single click:</p><ol class="list-decimal pl-5 space-y-1 my-2"><li>Switch the <strong>Document Type</strong> selector at the top of the editor from <em>Quotation</em> to <em>Invoice</em>.</li><li>Your line items, client details, logo, and tax rows stay intact automatically.</li><li>The document title updates to <code>INVOICE</code>, standard <code>QUO-</code> prefixes switch to <code>INV-</code>, <em>Valid Until</em> updates to <em>Due Date</em>, and invoice payment fields (amount paid, balance due, bank details, and payment link) unlock immediately.</li><li>Review the due date and click <strong>Download PDF</strong> or <strong>Print</strong>.</li></ol>'
  },
  {
    id: 'faq-taxes-gst-vat-discounts',
    category: 'Calculations',
    question: 'Can I add GST, VAT, or sales tax and discounts to quotes and invoices?',
    answerText:
      'Yes. The calculation engine computes all totals in real time for both quotes and invoices. You can add multiple tax rows (GST, VAT, CGST/SGST, or sales tax) with custom labels and rates, toggle tax per line item, apply percentage or fixed discounts, and include shipping fees and amounts paid.',
    answerHtml:
      '<p><strong>Yes.</strong> The calculation engine handles all financial totals dynamically in real time for both quotes and invoices:</p><ul class="list-disc pl-5 space-y-1 my-2"><li><strong>Multi-Tax Rows (GST, VAT, Sales Tax):</strong> Add one or more custom tax lines (e.g., GST, VAT, CGST/SGST, or local sales tax) with your exact rates.</li><li><strong>Line-Level Tax Toggles:</strong> Mark individual line items as taxable or tax-exempt.</li><li><strong>Flexible Discounts:</strong> Apply discounts as either a percentage (%) or a fixed amount.</li><li><strong>Shipping &amp; Amount Paid:</strong> Include shipping fees and record deposits or payments made on invoices to compute the exact balance due.</li></ul>'
  },
  {
    id: 'faq-invoice-payment-tracking',
    category: 'Billing',
    question: 'Can I include due dates, bank details, payment links, and balance due on invoices?',
    answerText:
      'Yes. When Invoice mode is selected, you can set a Due Date, enter any Deposit or Amount Paid, and the generator automatically calculates the remaining Balance Due and displays the payment status (Unpaid, Partially Paid, or Paid). You can also add your bank name, account or wire number, and a direct online payment link such as Stripe or PayPal.',
    answerHtml:
      '<p><strong>Yes.</strong> In <strong>Invoice</strong> mode, you get dedicated billing controls built right into the editor:</p><ul class="list-disc pl-5 space-y-1 my-2"><li><strong>Due Date &amp; Payment Status:</strong> Set an invoice due date and automatically display <em>Unpaid</em>, <em>Partially Paid</em>, or <em>Paid</em> status based on the amount paid.</li><li><strong>Amount Paid &amp; Balance Due:</strong> Record partial deposits or payments received and show the exact remaining balance due.</li><li><strong>Bank Details &amp; Payment Link:</strong> Include your bank name, account/wire number, and a direct online payment link (e.g., Stripe, PayPal, or payment portal).</li></ul>'
  },
  {
    id: 'faq-pdf-and-share',
    category: 'Export & Sharing',
    question: 'Can I download my quote or invoice as a PDF and print it?',
    answerText:
      'Yes. You can instantly export and download your quote or invoice as a high-resolution PDF calibrated for A4 printing, or print it directly. The PDF is generated client-side in your browser for maximum privacy and speed so you can attach it to an email, WhatsApp message, or Slack conversation.',
    answerHtml:
      '<p><strong>Yes.</strong> You can instantly download your quote or invoice as a high-resolution PDF calibrated for A4 printing, or use the Print button. Generation happens 100% client-side in your browser for fast export and complete privacy, ready to attach to emails, WhatsApp, or client portals.</p>'
  },
  {
    id: 'faq-terms-payments-signatures',
    category: 'Compliance & Legal',
    question: 'Can I include terms and conditions and digital signatures?',
    answerText:
      'Yes. Quote Generator Free lets you add custom notes, commercial terms and conditions, and an optional built-in Digital Signature Pad. You or your client can sign by drawing with a mouse or touchscreen, or by typing an authorized name with signer title and date.',
    answerHtml:
      '<p><strong>Yes.</strong> You can include custom notes, terms and conditions, and an optional built-in <strong>Digital Signature Pad</strong>:</p><ul class="list-disc pl-5 space-y-1 my-2"><li><strong>Notes &amp; Terms:</strong> Specify quotation validity windows, project scope, or invoice payment terms (e.g., Net 15 or Net 30).</li><li><strong>Digital Signature Pad:</strong> Sign directly using a mouse, trackpad, or touchscreen, or type an authorized name with title, date, and acceptance or payment statement.</li></ul>'
  },
  {
    id: 'faq-standard-quote-elements',
    category: 'Best Practices',
    question: 'What should be included in a standard business quote or invoice?',
    answerText:
      'A complete business quote or invoice should include: 1) Header with your business name, logo, contact details, and tax ID (VAT/GST/EIN). 2) Document number, issue date, and either Valid Until date (for quotes) or Due Date (for invoices). 3) Client billing and optional shipping details. 4) Itemized descriptions, quantities, units, and rates. 5) Subtotal, discounts, taxes, shipping, and total (plus amount paid and balance due on invoices). 6) Terms, bank/payment details, and signature when required.',
    answerHtml:
      '<p>A complete, professional business quote or invoice should include:</p><ul class="list-disc pl-5 space-y-1 my-2"><li><strong>Header &amp; Branding:</strong> Company name, logo, contact info, and business tax ID (VAT, GST, or EIN).</li><li><strong>Document Tracking:</strong> Unique reference number (e.g., <code>QUO-2026-01</code> or <code>INV-2026-01</code>), issue date, and <em>Valid Until</em> (quotes) or <em>Due Date</em> (invoices).</li><li><strong>Client Information:</strong> Client name, company, email, phone, and billing or shipping address.</li><li><strong>Itemized Breakdown:</strong> Descriptions, quantities, units, and unit rates.</li><li><strong>Financial Summary:</strong> Subtotal, discounts, itemized taxes (VAT/GST/Sales Tax), shipping, and total—plus amount paid and balance due on invoices.</li><li><strong>Payment &amp; Terms:</strong> Payment instructions, bank details or payment link, terms, and signature block when needed.</li></ul>'
  },
  {
    id: 'faq-logo-and-brand-customization',
    category: 'Customization',
    question: 'Can I customize the quote and invoice templates with my logo and brand colors?',
    answerText:
      'Yes! Quote Generator Free accepts PNG, JPG, JPEG, SVG, WebP, and GIF logos with adjustable sizing. You can choose from 5 designer templates (Modern Minimalist, Executive Corporate, Creative Studio, Nordic Clean, and Compact Tech) and apply your brand accent color.',
    answerHtml:
      '<p><strong>Yes.</strong> You have full control over your document branding:</p><ul class="list-disc pl-5 space-y-1 my-2"><li><strong>Universal Logo Engine:</strong> Upload company logos in PNG, JPG, JPEG, SVG, WebP, or GIF formats and adjust the logo size.</li><li><strong>5 Designer Templates:</strong> Switch instantly between Modern Minimalist, Executive Corporate, Creative Studio, Nordic Clean, and Compact Tech for both quotes and invoices.</li><li><strong>Brand Accent Colors:</strong> Pick from preset accent colors to style headings, tables, and highlights.</li></ul>'
  },
  {
    id: 'faq-multiple-currencies',
    category: 'International',
    question: 'Can I create quotes and invoices in multiple currencies?',
    answerText:
      'Yes. Quote Generator Free supports 150+ international currencies, including USD ($), EUR (€), GBP (£), CAD ($), AUD ($), JPY (¥), INR (₹), AED, CHF, SGD, and more. Switching currency automatically updates symbols and formatting across every line item, tax, and total.',
    answerHtml:
      '<p><strong>Yes.</strong> Quote Generator Free supports over <strong>150 world currencies</strong>, including USD ($), EUR (€), GBP (£), CAD ($), AUD ($), JPY (¥), INR (₹), AED, CHF, and SGD.</p><p>Switching currencies automatically formats all line items, taxes, subtotals, totals, and balances due with the appropriate currency symbol.</p>'
  },
  {
    id: 'faq-no-signup-required',
    category: 'Privacy & Security',
    question: 'Do I need to sign up or create an account to create a quote or invoice?',
    answerText:
      'No registration, sign-up, or account creation is required. Quote Generator Free runs 100% client-side in your browser. Your commercial data, client information, pricing, and logos are never sent to external servers and are saved locally in your browser storage.',
    answerHtml:
      '<p><strong>No.</strong> Quote Generator Free is completely registration-free. You do not need an account, email address, or credit card to create and download unlimited quotes and invoices.</p><p>The app runs <strong>100% in your browser</strong>. Your business details, client info, pricing, and logos are processed client-side and saved locally in your browser’s <code>localStorage</code> for privacy.</p>'
  },
  {
    id: 'faq-mobile-phone-support',
    category: 'Accessibility',
    question: 'Can I create and send quotes and invoices from my mobile phone?',
    answerText:
      'Yes. Quote Generator Free is responsive and works on smartphones and tablets (iOS and Android). You can enter items, upload logos from your device, sign on the touch-friendly signature pad, preview the formatted document, and download the PDF directly from your mobile browser.',
    answerHtml:
      '<p><strong>Yes.</strong> The web app is fully responsive and works seamlessly on smartphones and tablets (iOS and Android). You can add items on the go, upload logos from your photo library, sign with your finger on the signature pad, inspect the live preview, and download your PDF quote or invoice directly from your mobile browser.</p>'
  }
];
