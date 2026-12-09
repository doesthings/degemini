// Refresh the Google Search domains DeGemini runs on from Google's own list
// (https://www.google.com/supported_domains) and write them into
// src/manifest.json. Run with: npm run domains
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const manifestPath = join(root, 'src', 'manifest.json');

const res = await fetch('https://www.google.com/supported_domains');
if (!res.ok) throw new Error(`supported_domains: HTTP ${res.status}`);
const domains = (await res.text())
  .split('\n')
  .map((d) => d.trim().replace(/^\./, ''))
  .filter((d) => /^google\.[a-z.]+$/.test(d));
if (domains.length < 150) throw new Error(`only ${domains.length} domains; refusing to shrink the list`);

const search = [...new Set(domains)].sort((a, b) => (a === 'google.com' ? -1 : b === 'google.com' ? 1 : a.localeCompare(b)));
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const cs = manifest.content_scripts[0];
const keep = cs.matches.filter((m) => !/^https:\/\/www\.google\./.test(m));
cs.matches = keep.concat(search.map((d) => `https://www.${d}/*`));
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`✔ ${search.length} Google Search domains written to src/manifest.json`);
