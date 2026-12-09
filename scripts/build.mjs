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

// The layout probe people paste into the console on a Google page
// (CONTRIBUTING.md → "Testing across Google layouts"). Built from the real
// engine so it reports exactly what this version would hide.
const probe = [
  `// DeGemini ${manifest.version} layout probe. Paste into the browser console on a Google page.`,
  `// Changes nothing; prints a report with no URLs, search terms or result text.`,
  readFileSync(join(src, 'rules.js'), 'utf8'),
  readFileSync(join(src, 'core.js'), 'utf8'),
  readFileSync(join(root, 'scripts', 'probe-report.js'), 'utf8').replace('__VERSION__', manifest.version),
].join('\n');
writeFileSync(join(root, 'docs', 'layout-probe.js'), probe);
console.log('✔ built docs/layout-probe.js');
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
