// Lightweight lint: syntax-check every JS file and parse every JSON file in src/.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = new URL('../src/', import.meta.url).pathname;
let failed = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.js')) {
      try { execFileSync(process.execPath, ['--check', p], { stdio: 'pipe' }); }
      catch (e) { failed++; console.error(`✖ ${p}\n${e.stderr}`); }
    } else if (p.endsWith('.json')) {
      try { JSON.parse(readFileSync(p, 'utf8')); }
      catch (e) { failed++; console.error(`✖ ${p}: ${e.message}`); }
    }
  }
}

walk(root);
if (failed) process.exit(1);
console.log('✔ src/ is clean');
