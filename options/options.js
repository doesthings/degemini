const { RULES, APPS, DEFAULT_SETTINGS, withDefaults } = globalThis.DeGeminiRules;
const $ = (id) => document.getElementById(id);
let settings;

function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 1600);
}

async function save(patch, msg = 'Saved') {
  settings = withDefaults({ ...settings, ...patch });
  await browser.storage.sync.set(settings);
  render();
  toast(msg);
}

function switchEl(checked, onChange, label) {
  const wrap = document.createElement('span');
  wrap.className = 'switch';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  if (label) input.setAttribute('aria-label', label);
  input.addEventListener('change', () => onChange(input.checked));
  wrap.append(input, document.createElement('span'));
  return wrap;
}

function renderApps() {
  const box = $('apps');
  box.textContent = '';
  for (const app of APPS) {
    const label = document.createElement('label');
    label.className = 'app';
    const name = document.createElement('span');
    name.textContent = app.title;
    label.append(
      name,
      switchEl(settings.apps[app.id] !== false, (v) =>
        save({ apps: { ...settings.apps, [app.id]: v } }, `${app.title} ${v ? 'on' : 'off'}`), app.title)
    );
    box.append(label);
  }
}

function renderFeatures() {
  const box = $('features');
  box.textContent = '';
  // Group rules by the first app they belong to, in APPS order, with
  // multi-app rules under "Everywhere".
  const groups = [{ id: 'all', title: 'Across Google Workspace', rules: [] }]
    .concat(APPS.map((a) => ({ id: a.id, title: a.title, rules: [] })));
  for (const r of RULES) {
    const g = r.apps.length > 2 ? groups[0] : groups.find((x) => x.id === r.apps[0]);
    g.rules.push(r);
  }
  for (const g of groups) {
    if (!g.rules.length) continue;
    const h = document.createElement('h3');
    h.textContent = g.title;
    const card = document.createElement('div');
    card.className = 'card';
    for (const r of g.rules) {
      const appsOff = r.apps.every((a) => settings.apps[a] === false);
      const line = document.createElement('label');
      line.className = 'row line' + (appsOff ? ' disabled' : '');
      const text = document.createElement('span');
      const title = document.createElement('span');
      title.className = 'title';
      title.textContent = r.title;
      text.append(title);
      if (r.description) {
        const d = document.createElement('span');
        d.className = 'desc muted small';
        d.textContent = r.description;
        text.append(d);
      }
      const chips = document.createElement('span');
      chips.className = 'chips';
      for (const a of r.apps) {
        const c = document.createElement('span');
        c.className = 'chip';
        c.textContent = (APPS.find((x) => x.id === a) || {}).title.replace(/^Google /, '');
        chips.append(c);
      }
      text.append(document.createElement('br'), chips);
      line.append(
        text,
        switchEl(settings.features[r.id] !== false, (v) =>
          save({ features: { ...settings.features, [r.id]: v } }), r.title)
      );
      card.append(line);
    }
    box.append(h, card);
  }
}

function render() {
  $('enabled').checked = settings.enabled;
  document.body.classList.toggle('is-off', !settings.enabled);
  $('mode').value = settings.mode;
  $('showBadge').checked = settings.showBadge;
  if (document.activeElement !== $('customLabels')) $('customLabels').value = settings.customLabels;
  if (document.activeElement !== $('customSelectors')) $('customSelectors').value = settings.customSelectors;
  renderApps();
  renderFeatures();
}

function validateSelectors(text) {
  const bad = [];
  for (const line of text.split('\n').map((s) => s.trim())) {
    if (!line || line.startsWith('//')) continue;
    try { document.createDocumentFragment().querySelector(line); } catch (_) { bad.push(line); }
  }
  return bad;
}

function debounce(fn, ms) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

$('enabled').addEventListener('change', (e) => save({ enabled: e.target.checked }, e.target.checked ? 'DeGemini on' : 'DeGemini off'));
$('mode').addEventListener('change', (e) => save({ mode: e.target.value }));
$('showBadge').addEventListener('change', (e) => save({ showBadge: e.target.checked }));
$('all-on').addEventListener('click', () =>
  save({ features: Object.fromEntries(RULES.map((r) => [r.id, r.id === 'webOnly' ? settings.features.webOnly : true])) }, 'Hiding all AI features'));
$('all-off').addEventListener('click', () =>
  save({ features: Object.fromEntries(RULES.map((r) => [r.id, false])) }, 'Showing all AI features'));

// Firefox has no chrome://extensions page. Open the native shortcut manager
// when available (Firefox 128+); otherwise explain where to find it.
$('shortcuts').addEventListener('click', async () => {
  try {
    if (browser.commands.openShortcutSettings) {
      await browser.commands.openShortcutSettings();
      return;
    }
  } catch (_) { /* not supported */ }
  toast('Open about:addons → gear icon → Manage Extension Shortcuts');
});

$('customLabels').addEventListener('input', debounce((e) => save({ customLabels: e.target.value }), 400));
$('customSelectors').addEventListener('input', debounce((e) => {
  const bad = validateSelectors(e.target.value);
  $('custom-status').textContent = bad.length ? `Ignored invalid selector${bad.length > 1 ? 's' : ''}: ${bad.join(', ')}` : '';
  save({ customSelectors: e.target.value });
}, 400));

$('export').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'degemini-settings.json';
  a.click();
  URL.revokeObjectURL(a.href);
});
$('import').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data || typeof data !== 'object') throw new Error('not an object');
    await save(withDefaults(data), 'Settings imported');
  } catch (err) {
    toast('That file is not a DeGemini settings file');
  }
  e.target.value = '';
});
$('reset').addEventListener('click', () => {
  if (confirm('Reset all DeGemini settings to their defaults?')) save(DEFAULT_SETTINGS, 'Defaults restored');
});

browser.storage.onChanged.addListener(async (_c, area) => {
  if (area !== 'sync') return;
  settings = withDefaults(await browser.storage.sync.get(null));
  render();
});

(async () => {
  $('version').textContent = 'v' + browser.runtime.getManifest().version;
  settings = withDefaults(await browser.storage.sync.get(null));
  render();
})();
