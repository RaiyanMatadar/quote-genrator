# SEO Audit Report — `quotegeneratorfree.com`

**Audit Date:** November 30, 2026  
**Scope:** Static source (`src/`, `public/`, `astro.config.mjs`, `wrangler.jsonc`), production build (`dist/`), local Lighthouse 13.6.0 & headless Chrome viewport checks (`http://127.0.0.1:4321`), and live HTTP/public-file checks (`https://quotegeneratorfree.com`).

---

## 1. Overall Score & Summary

**Overall SEO Score:** **64 / 100** — **Grade: D** *(Scale: A ≥ 90, B 80–89, C 70–79, D 60–69, F < 60)*

The site has a solid technical Astro foundation: clean trailing-slash URLs, unique titles and meta descriptions on every page, zero CLS (`0` on mobile), valid `Organization`/`WebSite`/`BreadcrumbList`/`FAQPage` JSON-LD, zero horizontal overflow down to `320px`, and `100` in both Lighthouse SEO and Best Practices on the tested pages. However, four major issues suppress its organic search potential: (1) live `http://` and `www.` variants return `HTTP 200 OK` without redirecting to `https://quotegeneratorfree.com/`, splitting canonical signals; (2) all 12 languages are client-side `localStorage` DOM swaps with zero indexable URLs or `hreflang` tags (0% non-English indexability); (3) mobile performance lags (`75` on `/`, `970 ms` TBT) due to eager `gtag.js`, eager `QuoteApp` hydration (`client:load`), render-blocking Google Fonts, and `max-age=0` caching on hashed `/_astro/*` assets; and (4) only a single commercial landing page exists, while `<h2>Acme Studio & Labs</h2>` from the app preview leaks into the homepage heading outline and multiple accessibility/contrast errors reduce usability.

---

## 2. Category Scorecard

| Category | Score | Max | Main Reason |
|---|---:|---:|---|
| **A. Technical SEO** | **14** | 20 | Clean canonicals, sitemaps, 404, and single-hop `_redirects`, but live `http://` and `www.` serve `200 OK` without 301s, plus Cloudflare's managed `robots.txt` blocks AI crawlers in conflict with `llms.txt`. |
| **B. On-page SEO** | **18** | 25 | Unique titles (<60 chars), descriptions (<160 chars), single H1, and deep 3,547-word homepage; penalized for `<h2>Acme Studio & Labs</h2>` polluting the homepage H2 outline, minor H2→H3 skips, and missing `quote template` body focus. |
| **C. Structured data and social** | **6** | 10 | Valid `Organization`, `WebSite`, `WebPage`, `BreadcrumbList`, and `FAQPage` JSON-LD with no fake ratings; missing `WebApplication` schema, `og-image.png` is `1405×736` (688 KB) vs declared `1200×630`, and privacy/watermark copy contradicts `gtag.js` and PDF footer behavior. |
| **D. Performance and Core Web Vitals** | **14** | 20 | Desktop scores `98–99`, CLS is `0–0.019`, but mobile scores `75–78` on `/` and `/about/` with `970 ms` TBT and `2.6 s` LCP from eager `gtag.js`, `client:load` hydration, render-blocking Google Fonts, and `max-age=0` on hashed assets. |
| **E. Mobile and accessibility** | **6** | 10 | Clean viewport tag and `0 px` page-level horizontal overflow at `320–768px`, but homepage Lighthouse Accessibility is `86` (mobile) / `82` (desktop) due to unlabeled inputs, nameless icon buttons, empty table header, small targets, and contrast failures. |
| **F. International and multilingual** | **1** | 5 | Client-side `i18n.ts` switches partial UI strings via `localStorage`; zero localized URLs, zero `hreflang`, static `lang="en"` and `og:locale="en_US"`. Google indexes 0% of translated content. |
| **G. Content strategy and keyword coverage** | **5** | 10 | Strong consolidated guide and 14 FAQs on `/`, but relying on one landing page misses dedicated intent pages (`/invoice-generator/`, `/quote-generator/`, `/gst-invoice-generator/`, `/invoice-template/`). |
| **Total** | **64** | **100** | **Grade: D** |

---

## 3. Lighthouse Results

Measured locally against the production build (`npm run build` + `npm run preview` at `http://127.0.0.1:4321`) using **Lighthouse 13.6.0** and headless Chrome.

| Page | Form Factor | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS | Speed Index |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` (Home) | Mobile | **75** | **86** | **100** | **100** | 1.7 s | 2.6 s | 970 ms | 0 | 1.7 s |
| `/` (Home) | Desktop | **99** | **82** | **100** | **100** | 0.6 s | 0.9 s | 50 ms | 0.019 | 0.7 s |
| `/about/` | Mobile | **78** | **95** | **100** | **100** | 1.5 s | 2.5 s | 800 ms | 0 | 1.5 s |
| `/about/` | Desktop | **98** | **95** | **100** | **100** | 0.5 s | 1.0 s | 70 ms | 0.001 | 0.7 s |
| `/contact/` | Mobile | **89** | **96** | **100** | **100** | 1.5 s | 1.5 s | 410 ms | 0 | 1.7 s |
| `/contact/` | Desktop | **99** | **96** | **100** | **100** | 0.5 s | 0.9 s | 10 ms | 0.001 | 0.6 s |

*Note: Local `astro preview` tests do not include real-world Cloudflare edge RTT or live CDN cache headers, though `gtag.js` (`https://www.googletagmanager.com/gtag/js?id=G-M4QL7N5V6T`) and Google Fonts were fetched live during these runs.*

---

## 4. What Is Working Well

- **Clean Metadata & Heading Counts:** Every indexable page in `dist/` has a unique title (`37–50` chars), unique description (`144–153` chars), self-referencing trailing-slash `<link rel="canonical">`, and exactly one `<h1>`.
- **Solid Base JSON-LD & Honest Claims in Schema:** `src/layouts/Layout.astro` builds a clean `@graph` (`Organization`, `WebSite`, `WebPage`/`AboutPage`/`ContactPage`, `BreadcrumbList` on subpages) and `src/components/landing/Faq.astro` outputs valid `FAQPage` markup for all 14 visible FAQs without fabricated `AggregateRating` scores.
- **Single-Hop Trailing-Slash & Legacy Redirects:** `astro.config.mjs` (`trailingSlash: 'always'`), `wrangler.jsonc` (`"html_handling": "auto-trailing-slash"`, `"not_found_handling": "404-page"`), and `public/_redirects` execute clean single-hop `301`s (verified live on `/about` → `/about/`, `/privacy` → `/privacy-policy/`, `/privacy/` → `/privacy-policy/`, `/terms-and-conditions` → `/terms/`, `/index.html` → `/`), and unknown URLs return `HTTP 404` with `noindex, nofollow`.
- **Zero Layout Shift & Zero Mobile Page Overflow:** CLS is `0` on mobile across all three tested pages, and headless Chrome viewport checks at `320px`, `375px`, `425px`, and `768px` confirmed `scrollWidth === innerWidth` (`0 px` page overflow) on `/`, `/about/`, and `/contact/`, including the mobile PDF preview tab.
- **Deferred PDF Export Libraries:** `src/utils/pdfExporter.ts` dynamically `import()`s `jspdf` (`399.7 KB`), `html2canvas-pro` (`218.5 KB`), and `canvas-confetti` (`10.6 KB`) only when downloading a PDF, keeping them out of the initial page-load bundle.

---

## 5. Problems Found

| Priority | Issue | Where (File or URL) | Why It Matters | Exact Fix |
|---|---|---|---|---|
| **Critical** | `http://` and `www.` variants return `HTTP 200 OK` without redirecting to `https://quotegeneratorfree.com/` | Live DNS/Cloudflare (`http://quotegeneratorfree.com/`, `https://www.quotegeneratorfree.com/`, `http://www.quotegeneratorfree.com/`) | Search engines can crawl and split ranking signals across 4 host/protocol duplicates, and HSTS headers sent over plain HTTP are ignored by browsers. | Enable Cloudflare **Always Use HTTPS** and add a Cloudflare Redirect Rule (301) redirecting `www.quotegeneratorfree.com/*` → `https://quotegeneratorfree.com/$1` (preserve path & query). |
| **Critical** | All 12 languages are client-side only; zero indexable localized URLs or `hreflang` | `src/scripts/i18n.ts`, `src/layouts/Layout.astro` (`lang="en"`, `og:locale="en_US"`), `src/data/uiTranslations.ts` | Googlebot crawls without `localStorage`, so 0% of Spanish, French, German, Arabic, Hindi, Japanese, or Chinese content is indexed. Additionally, `SeoContent.astro` and `Faq.astro` items lack `data-i18n` even for human switchers. | Use Astro's built-in i18n routing (`/es/`, `/fr/`, `/ar/`, etc.), render translated HTML server-side per route, set `<html lang>` + `og:locale` + JSON-LD `inLanguage` dynamically, and emit `<link rel="alternate" hreflang="...">` + `x-default`. |
| **High** | Preview template injects `<h2>Acme Studio & Labs</h2>` as the homepage's first H2 | `src/components/app/templates/MinimalistTemplate.tsx` (lines 66, 336), `CorporateTemplate.tsx` (lines 53, 327), `dist/index.html` | Google reads `Acme Studio & Labs` (sample placeholder text) as the primary `<h2>` directly beneath `<h1>Free Quote & Invoice Generator</h1>`, diluting topical relevance. | Replace `<h2>` inside all PDF/preview templates (`MinimalistTemplate.tsx`, `CorporateTemplate.tsx`) with `<p>` or `<div>` styled identically; reserve `<h2>`/`<h3>` strictly for real page sections. |
| **High** | Missing `WebApplication` / `SoftwareApplication` JSON-LD | `src/layouts/Layout.astro` (lines 64–130), `src/pages/index.astro` | The homepage is a free interactive web app; adding `WebApplication` schema improves entity understanding and rich-result eligibility for free browser tools. | Add a `WebApplication` node to the homepage JSON-LD `@graph` with `applicationCategory: "BusinessApplication"`, `operatingSystem: "Any"`, `browserRequirements: "Requires JavaScript"`, and `offers: { "@type": "Offer", "price": "0", "priceCurrency": "USD" }`. |
| **High** | `og-image.png` is `1405×736` (`704 KB`), mismatched with declared `1200×630` metadata | `public/og-image.png`, `src/layouts/Layout.astro` (lines 241–242) | Social platforms and Slack/WhatsApp scrapers crop or reject oversized/mismatched OG cards, and 704 KB slows link-preview fetching. | Resize and compress `public/og-image.png` to exact `1200×630` (ideally `< 150 KB` via pngquant/lossy PNG or JPEG/WebP fallback) matching `og:image:width` and `og:image:height`. |
| **High** | High Mobile TBT (`970 ms` on `/`, `800 ms` on `/about/`) and borderline LCP (`2.6 s`) | `src/layouts/Layout.astro` (lines 137–145, 256–259), `src/pages/index.astro` (line 25) | `gtag.js` (`176.9 KB`, `719.6 ms` mobile bootup) runs eagerly in `<head>`, Google Fonts CSS blocks rendering (`892 ms` on mobile), and `QuoteApp` uses `client:load` (`4.7 s` main-thread work). | Self-host Geist/Geist Mono WOFF2 fonts (or preload + `media="print" onload`), switch `<QuoteApp client:visible />` (or `client:idle`), and defer `gtag.js` initialization until `requestIdleCallback` / `load` / first interaction. |
| **High** | Multiple WCAG / Lighthouse Accessibility failures (`86` mobile / `82` desktop on `/`) | `src/components/app/QuoteEditor.tsx` (lines 175–504, 465–471), `LineItemsEditor.tsx` (lines 133–159, 224–237, 258–274), `Header.astro` (line 76), `MobilePreviewButton.tsx` (line 29), `SeoContent.astro` (line 82) | Unlabeled inputs (`label` audit = 0), nameless mobile duplicate/delete & remove-tax buttons (`button-name` = 0), `aria-label` mismatch (`"Create Quote or Invoice"` vs `"Create Quote / Invoice"`), and empty `<th class="p-3 sm:p-4">&nbsp;</th>` (`td-has-header` = 0) hurt screen readers and accessibility scores. | Add `htmlFor`/`id` or `aria-label` to every input and icon button; change `Header.astro` `aria-label` to `"Create Quote / Invoice"` (or remove redundant `aria-label`); fix `MobilePreviewButton.tsx` `aria-label`; add `"Feature"` text (or `sr-only`) to the empty `<th>` in `SeoContent.astro`. |
| **High** | Single landing page limits high-intent keyword targeting | `src/pages/` (only `/`, `/about/`, `/contact/`, `/privacy-policy/`, `/terms/`) | Trying to rank one URL for `quote generator`, `invoice generator`, `gst invoice generator`, `estimate generator`, and `invoice template` forces compromises in `<title>`, `<h1>`, and default editor state. | Create dedicated, canonicalized landing pages (e.g., `/invoice-generator/`, `/quote-generator/`, `/gst-invoice-generator/`, `/invoice-template/`) with tailored `<title>`, `<h1>`, guide/FAQ copy, and pre-set `QuoteApp` mode/props. |
| **Medium** | Hashed `/_astro/*` assets and `/og-image.png` served with `Cache-Control: public, max-age=0, must-revalidate` | `public/_headers`, live `https://quotegeneratorfree.com/_astro/QuoteApp.Dp9_T7h2.js` | Repeat visitors must revalidate `~300–470 KB` of immutable hashed JS/CSS on every page view, hurting repeat-visit LCP/INP. | Add `/_astro/*` rule in `public/_headers`: `Cache-Control: public, max-age=31536000, immutable` (and `max-age=86400` for icons/images). |
| **Medium** | Cloudflare Managed `robots.txt` blocks AI search/user agents while `public/llms.txt` invites them | Live `https://quotegeneratorfree.com/robots.txt`, `public/llms.txt` | Cloudflare injects `Disallow: /` for `ChatGPT-User`, `Perplexity-User`, `Claude-User`, `Google-NotebookLM`, etc., preventing AI answer engines from citing the site despite `llms.txt`. | Review Cloudflare Bot/AI Crawl Control settings: allow search/user-fetchers (`ChatGPT-User`, `Perplexity-User`, `OAI-SearchBot`, `Claude-User`) if you want AI search visibility, while keeping training-only bots blocked if desired. |
| **Medium** | Trust-claim contradictions: "Zero Tracking / No Cookies" vs GA4; "Zero Watermarks" vs PDF footer | `src/components/landing/Footer.astro` (lines 28, 98), `src/pages/privacy-policy.astro` (lines 58, 64, 139), `src/layouts/Layout.astro` (line 137), `src/utils/pdfExporter.ts` (lines 732–848) | Claiming "No cookies · Zero tracking" while loading `gtag.js` (`G-M4QL7N5V6T`), and claiming "zero watermarks" while stamping an `ADVERTISEMENT FOOTER` on every PDF page, damages user trust and risks regulatory/EEAT scrutiny. | Update `privacy-policy.astro` and `Footer.astro` to disclose privacy-safe aggregate GA4 analytics accurately (or switch to cookieless analytics), and clarify/remove the PDF promotional footer or reword the "zero watermarks" claim. |
| **Medium** | Color contrast & touch-target failures across UI and guide | `src/components/landing/HowItWorks.astro` (lines 16, 24, 32), `QuoteApp.tsx` (lines 264, 267), `Faq.astro` (line 71), `Toolbar.tsx` (line 171), `MinimalistTemplate.tsx` | Dark mode `text-neutral-600` on `#171717` (`2.29:1`) and `text-neutral-500` on `#09090b` (`4.19:1`) fail WCAG AA; `16×16px` color swatches and `12×12px` checkboxes fail Lighthouse `target-size`. | Lighten dark-mode muted text (`dark:text-neutral-400` or `#a3a3a3`+), increase swatch/icon button hit areas (`min-w-[24px] min-h-[24px]` or `p-1.5` padding), and increase `<12px` body text where feasible. |
| **Medium** | Heading hierarchy skips & awkward keyword phrasing | `src/pages/about.astro` (line 205), `src/pages/contact.astro` (line 113), `src/components/landing/SeoContent.astro` (lines 287–288, 413) | Standalone CTAs use `<h3>` after an `<h2>` section without being subsections; `SeoContent.astro` reads `"export a clean PDF quote generator and PDF invoice generator result"` and omits exact `"quote template"` (`0` matches). | Change standalone CTA headings to `<h2>` (or `<p>`), make `contact.astro` line 113 an `<h2>`, rewrite line 287 naturally (`"export a clean PDF quote or PDF invoice"`), and work `"quote template"` / `"invoice template"` naturally into headings/copy. |
| **Low** | Stale `@astrojs/sitemap` filter & duplicate sitemap index endpoints | `astro.config.mjs` (lines 16–24), `src/pages/sitemap.xml.ts`, `public/robots.txt` | Filter excludes `/privacy/` and `/terms-and-conditions/` (non-existent; actual routes are `/privacy-policy/` and `/terms/`), and both `/sitemap-index.xml` and `/sitemap.xml` exist. | Clean up `astro.config.mjs` filter (decide whether legal pages belong in sitemap) and standardize on `/sitemap-index.xml` (or remove the duplicate). |
| **Low** | `public/favicon.svg` is `22.8 KB` embedding a base64 PNG; both `html2canvas` & `html2canvas-pro` bundled in `dist/_astro/` | `public/favicon.svg`, `src/utils/pdfExporter.ts` (line 97) | Unnecessary asset bloat in `dist/` and slower SVG favicon decoding. | Replace `public/favicon.svg` with a clean `<1 KB` vector SVG (like `public/logo.svg`) and drop the unused `html2canvas` fallback package if `html2canvas-pro` is reliable. |

---

## 6. Prioritised Action Plan

### Top 10 Fixes (Ordered by SEO & Traffic Impact)
1. **Enforce single canonical host & HTTPS at Cloudflare edge:** Enable *Always Use HTTPS* and add a `301` redirect from `www.quotegeneratorfree.com` to `https://quotegeneratorfree.com`.
2. **Build dedicated high-intent landing pages:** Launch `/invoice-generator/`, `/quote-generator/`, `/gst-invoice-generator/`, `/estimate-generator/`, and `/invoice-template/` with unique copy, FAQs, and pre-configured `QuoteApp` modes, linked from Header, Footer, and `SeoContent.astro`.
3. **Implement real indexable i18n routes (`/es/`, `/fr/`, `/de/`, `/ar/`, etc.):** Use Astro i18n routing with server-rendered translations, dynamic `<html lang>`, `og:locale`, and `<link rel="alternate" hreflang="...">` + `x-default`.
4. **Fix mobile performance & Core Web Vitals (`75` → `90+`):** Defer `gtag.js` until `load`/idle, self-host or non-blockingly load Geist fonts, and hydrate `QuoteApp` with `client:idle` or `client:visible` (or split toolbar/editor).
5. **Add `WebApplication` JSON-LD on `/`:** Include free offer (`price: "0"`), category (`BusinessApplication`), and feature list in `Layout.astro`.
6. **Remove `<h2>` from preview templates:** Replace `<h2>` in `MinimalistTemplate.tsx` and `CorporateTemplate.tsx` with `<p>`/`<div>` so `"Acme Studio & Labs"` stops polluting the homepage outline.
7. **Fix all Lighthouse Accessibility errors (`86` → `98+`):** Add `htmlFor`/labels to `QuoteEditor.tsx` & `LineItemsEditor.tsx`, `aria-label` on icon buttons, fix `Header.astro` / `MobilePreviewButton.tsx` `aria-label` mismatches, fix empty `<th>` in `SeoContent.astro`, and fix dark-mode contrast + small touch targets.
8. **Optimize `public/og-image.png` to exact `1200×630` (<150 KB):** Regenerate at exact declared dimensions so `og:image:width`/`height` match reality.
9. **Add immutable caching in `public/_headers`:** Cache `/_astro/*` with `public, max-age=31536000, immutable`.
10. **Align `robots.txt` AI policy & trust disclosures:** Allow AI search-citation user agents (`ChatGPT-User`, `Perplexity-User`) in Cloudflare to match `llms.txt`, and reconcile GA4 / PDF footer disclosures with `privacy-policy.astro` and `Footer.astro`.

### Quick Wins (< 30 Minutes Each)
- **Remove `<h2>` in `MinimalistTemplate.tsx` & `CorporateTemplate.tsx`** (~5 min) — immediately cleans up the homepage `H1 → H2` outline.
- **Add `public/_headers` cache rule for `/_astro/*`** (~5 min) — `Cache-Control: public, max-age=31536000, immutable`.
- **Fix `Header.astro`, `MobilePreviewButton.tsx`, `SeoContent.astro` empty `<th>`, and `Remove` button `aria-label`s** (~15 min) — resolves `button-name`, `label-content-name-mismatch`, and `td-has-header`.
- **Add `WebApplication` JSON-LD to `Layout.astro` on `/`** (~10 min).
- **Fix awkward `"PDF quote generator result"` copy in `SeoContent.astro` line 287 & add `"quote template"`** (~10 min).
- **Fix dark-mode contrast classes (`HowItWorks.astro` `dark:text-neutral-600` → `dark:text-neutral-400`, `Faq.astro`/`QuoteApp.tsx` `dark:text-neutral-500` → `dark:text-neutral-400`)** (~15 min).
- **Enable Cloudflare *Always Use HTTPS* + `www` → apex 301 Redirect Rule** (~10 min in Cloudflare dashboard).

---

## 7. Keyword Opportunity List (15 Target Keywords & Page Ideas)

| # | Keyword / Page Idea | Suggested URL | Search Intent |
|---|---|---|---|
| 1 | **free invoice generator** | `/invoice-generator/` | Transactional (tool) — users wanting an instant invoice maker without quotes |
| 2 | **free quote generator** | `/quote-generator/` | Transactional (tool) — users focused specifically on client price quotes |
| 3 | **estimate generator** | `/estimate-generator/` | Transactional (tool) — contractors & trades looking to create project estimates |
| 4 | **invoice template** (printable / PDF) | `/invoice-template/` | Commercial / Transactional — users seeking reusable downloadable layouts |
| 5 | **quote template** (PDF / editable) | `/quote-template/` | Commercial / Transactional — currently **0 exact matches** on homepage |
| 6 | **GST invoice generator** | `/gst-invoice-generator/` | Transactional (regional) — India/AU/SG/CA businesses needing GST/CGST/SGST rows |
| 7 | **VAT invoice generator** | `/vat-invoice-generator/` | Transactional (regional) — UK/EU businesses needing VAT rate & tax ID fields |
| 8 | **freelance invoice generator** | `/freelance-invoice-generator/` | Transactional (persona) — solo designers, writers, developers billing hourly/fixed |
| 9 | **contractor estimate & quote generator** | `/contractor-quote-generator/` | Transactional (vertical) — electricians, plumbers, builders separating labor & materials |
| 10 | **proforma invoice generator** | `/proforma-invoice-generator/` | Transactional — B2B / international trade pre-shipment billing |
| 11 | **quote vs invoice** (complete guide + template) | `/guides/quote-vs-invoice/` | Informational → Commercial — captures top-of-funnel learners & routes to editor |
| 12 | **how to write a quote for a client** | `/guides/how-to-write-a-quote/` | Informational — freelance/trades onboarding with copyable line-item examples |
| 13 | **construction quote template / generator** | `/construction-quote-generator/` | Transactional (vertical) — high-value trade estimating |
| 14 | **receipt generator free** | `/receipt-generator/` | Transactional (adjacent) — paid-in-full invoices / payment receipts |
| 15 | **small business invoice maker (no sign up)** | `/small-business-invoice-generator/` | Transactional — targets users burned by paywalls/forced registration |

---

## 8. What I Could Not Verify (And What to Check in GSC & GA4)

Because this audit inspected source code, built output, local Chrome/Lighthouse runs, and live public HTTP responses without access to your Google or Cloudflare dashboards, the following could **not** be verified:

- **Real Google rankings, impressions, CTR, and indexed URL count** (including whether Google has indexed `www.`, `http://`, or legacy `/privacy/` URLs).
- **Backlink profile, referring domains, anchor-text distribution, and spam/toxic links.**
- **Real-user Core Web Vitals (CrUX field data, especially INP)** and live organic traffic/conversion rates.
- **Cloudflare dashboard rules** (DNS, SSL/TLS mode, *Always Use HTTPS*, AI Crawl Control settings, and whether Cloudflare Analytics or Bot Fight Mode alters live responses).

### Checklist for Google Search Console (GSC) & GA4
1. **GSC → Indexing → Pages:** Check whether `www.quotegeneratorfree.com` or `http://` URLs appear as *"Duplicate without user-selected canonical"* or *"Indexed, not submitted in sitemap"*.
2. **GSC → Performance → Search Results:** Filter by query (`quote generator`, `invoice generator`, `free invoice generator`) to see current average position, impressions, and CTR—especially queries getting high impressions on `/` with low CTR (prime candidates for dedicated landing pages).
3. **GSC → Sitemaps:** Confirm `/sitemap.xml` (or `/sitemap-index.xml`) shows `Success` with `5` discovered URLs and zero fetch errors.
4. **GSC → Core Web Vitals:** Check Mobile field **LCP** and **INP** status; compare real-user INP against the `970 ms` lab TBT caused by `QuoteApp` hydration and `gtag.js`.
5. **GA4 → Events & Engagement:** Inspect `quote_created`, `invoice_created`, `pdf_download`, and `logo_uploaded` (`src/utils/analytics.ts`) by landing page and device category (`mobile` vs `desktop`) to measure whether mobile TBT or small editor targets cause drop-offs before `pdf_download`.
