// Package src/ into dist/degemini-<version>.zip, ready for the Chrome Web
// Store, Edge Add-ons or "Load unpacked".
import { readFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const src = join(root, 'src');
const dist = join(root, 'dist');
const { version } = JSON.parse(readFileSync(join(src, 'manifest.json'), 'utf8'));
const out = join(dist, `degemini-${version}.zip`);

mkdirSync(dist, { recursive: true });
if (existsSync(out)) rmSync(out);

try {
  execFileSync('zip', ['-r', '-X', '-q', out, '.', '-x', '*.DS_Store', 'icons/icon.svg'], { cwd: src, stdio: 'inherit' });
} catch (e) {
  console.error('Building needs the `zip` command (preinstalled on macOS and most Linux distros).');
  process.exit(1);
}
console.log(`✔ built ${out.replace(root, '')}`);
