// Package src/ into one zip per browser:
//   dist/degemini-<version>-chrome.zip   Chrome Web Store, Edge Add-ons, "Load unpacked"
//   dist/degemini-<version>-firefox.zip  addons.mozilla.org, about:debugging
// src/manifest.json carries the keys for both browsers so src/ loads unpacked
// in either; each zip gets a manifest with only the keys its browser reads.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const src = join(root, 'src');
const dist = join(root, 'dist');
const manifest = JSON.parse(readFileSync(join(src, 'manifest.json'), 'utf8'));

const targets = {
  chrome(m) {
    delete m.browser_specific_settings;
    m.background = { service_worker: m.background.service_worker };
    return m;
  },
  firefox(m) {
    delete m.minimum_chrome_version;
    m.background = { scripts: m.background.scripts };
    return m;
  },
};

mkdirSync(dist, { recursive: true });
for (const [name, transform] of Object.entries(targets)) {
  const stage = join(dist, name);
  const out = join(dist, `degemini-${manifest.version}-${name}.zip`);
  rmSync(stage, { recursive: true, force: true });
  if (existsSync(out)) rmSync(out);
  cpSync(src, stage, { recursive: true, filter: (p) => !p.endsWith('.DS_Store') && !p.endsWith('icon.svg') });
  const m = transform(structuredClone(manifest));
  writeFileSync(join(stage, 'manifest.json'), JSON.stringify(m, null, 2) + '\n');
  try {
    execFileSync('zip', ['-r', '-X', '-q', out, '.'], { cwd: stage, stdio: 'inherit' });
  } catch (e) {
    console.error('Building needs the `zip` command (preinstalled on macOS and most Linux distros).');
    process.exit(1);
  }
  console.log(`✔ built ${out.replace(root, '')}`);
}
