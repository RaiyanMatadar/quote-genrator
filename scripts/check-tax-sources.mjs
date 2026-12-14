import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const RATES = 'public/tax-rates.json';
const HASHES = '.github/tax-source-hashes.json';

const { countries } = JSON.parse(readFileSync(RATES, 'utf8'));
const seen = existsSync(HASHES) ? JSON.parse(readFileSync(HASHES, 'utf8')) : {};

const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' });
const openTitles = new Set(
  JSON.parse(gh('issue', 'list', '--state', 'open', '--limit', '500', '--json', 'title'))
    .map((issue) => issue.title),
);

function report(title, body) {
  if (openTitles.has(title)) return;
  gh('issue', 'create', '--title', title, '--body', body);
  openTitles.add(title);
}

// Compare visible text only, so script and style changes don't raise alerts.
const visibleText = (html) =>
  html
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

for (const [code, { sourceUrl }] of Object.entries(countries)) {
  let hash;
  try {
    const res = await fetch(sourceUrl, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    hash = createHash('sha256').update(visibleText(await res.text())).digest('hex');
  } catch (error) {
    report(
      `Tax source unreachable: ${code}`,
      `Could not open ${sourceUrl}\n\nError: ${error.message}\n\nCheck the rate by hand.`,
    );
    continue;
  }

  const old = seen[code];
  if (old && old.url === sourceUrl && old.hash !== hash) {
    report(
      `Tax source changed: ${code}`,
      `The page text changed: ${sourceUrl}\n\nThis does not prove the rate changed. Check it, then edit ${RATES} if needed.`,
    );
  }
  seen[code] = { url: sourceUrl, hash };
}

writeFileSync(HASHES, JSON.stringify(seen, null, 2) + '\n');