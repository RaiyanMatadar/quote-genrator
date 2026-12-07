# Pages, routes, and SEO

Pages, routes, and SEO ensures every Astro static page, sitemap endpoint, and error page builds cleanly, serves HTTP `200` (and `404` for unknown paths), includes valid SEO metadata, and renders in the browser without console or network errors.

## Sub-features

- `routes-http` verifies HTTP `200`, `<title>`, `<link rel="canonical">`, and `<main>` across `/`, `/about/`, `/contact/`, `/privacy-policy/`, and `/terms/`.
- `routes-sitemaps` verifies `/sitemap.xml`, `/sitemap-0.xml`, and `/sitemap-index.xml` return valid XML sitemap structures.
- `routes-errors` verifies `/404.html` and `/500.html` render with `noindex, nofollow`, and unknown URLs return HTTP `404`.
- `routes-nav` verifies navigation from header/footer links renders each page cleanly in the browser with zero runtime errors.

## How to get to it (user POV)

- Visit `/` directly or click the `Quote Generator Free - Home` brand link in the header.
- Choose `About`, `Contact`, `Privacy Policy`, or `Terms of Service` in the header or footer navigation.
- Navigate to an unknown path such as `/nonexistent-verify-check/` to trigger the `404` handler.

## Driving it with verify.mjs

Preconditions:

- `verify.mjs gate` succeeded so `dist/` contains the latest static pages.
- `verify.mjs doctor` reports `healthy: true` on the isolated preview URL.

- **Audit all HTTP routes and sitemaps.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs routes`. Exit code `0` and JSON output report `checked: 11` including `200` on all pages/sitemaps and `404` on `/nonexistent-verify-check/`.
- **Visit About page in browser.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser goto /about/`. Title includes `About Us – Free Quote & Invoice Generator`.
- **Visit Privacy Policy and Terms.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser goto /privacy-policy/` and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser goto /terms/`. Each page renders its `<h1>` heading and `<main>` content.
- **Visit Contact and 404 pages.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser goto /contact/` and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser goto /404.html`. `/404.html` displays `404` and `This Page Has Wandered Off`.
- **Check errors and capture proof.** Run `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser goto /`, `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser wait-hydrated`, `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser snapshot --path pages/home.aria.txt`, `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser screenshot --path pages/home.png`, and `node .agents/skills/verify-quote-generator/scripts/verify.mjs browser errors --strict`. Zero console or network errors are reported.

## Gotchas

- `astro.config.mjs` sets `trailingSlash: 'always'` and `wrangler.jsonc` sets `html_handling: "auto-trailing-slash"`; always check canonical links with trailing slashes (`/about/`, `/contact/`, `/privacy-policy/`, `/terms/`).
- `/404.html` and `/500.html` intentionally set `noindex, nofollow` and are excluded from the sitemap filter in `astro.config.mjs`.
- `astro preview` serves static files from `dist/`, so route checks test stale HTML unless `verify.mjs gate` (or `npm run build`) ran after the last edit.
