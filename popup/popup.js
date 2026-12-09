const { RULES, APPS, withDefaults } = globalThis.DeGeminiRules;
const $ = (id) => document.getElementById(id);

const ruleTitle = (id) =>
  id === 'custom' ? 'Your custom rules' : (RULES.find((r) => r.id === id) || {}).title || id;
const appTitle = (id) => (APPS.find((a) => a.id === id) || {}).title || id;

let settings;
let tab;

async function load() {
  settings = withDefaults(await browser.storage.sync.get(null));
  $('enabled').checked = settings.enabled;
  [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  let status = null;
  try {
    status = tab && (await browser.tabs.sendMessage(tab.id, { type: 'degemini:get-status' }));
  } catch (_) { /* not a supported page */ }
  render(status);
}

function render(status) {
  const list = $('hidden-list');
  list.textContent = '';
  const headline = $('headline');
  $('app-row').hidden = !status;
  $('peek').hidden = !status || !settings.enabled;

  if (!status) {
    headline.textContent = 'Open Google Search, Gmail, Docs, Sheets, Slides or Drive to see what DeGemini hides.';
    headline.classList.add('muted');
    return;
  }
  headline.classList.remove('muted');
  $('app-label').textContent = `Enabled on ${appTitle(status.app)}`;
  $('app-enabled').checked = settings.apps[status.app] !== false;
  $('peek').textContent = status.peeking ? 'Hide Gemini again' : 'Peek at Gemini';

  if (!settings.enabled) {
    headline.textContent = 'DeGemini is turned off.';
  } else if (status.peeking) {
    headline.textContent = 'Peeking: Gemini is visible on this tab until you reload or press Hide again.';
  } else if (!status.active) {
    headline.textContent = `DeGemini is off for ${appTitle(status.app)}.`;
  } else if (!status.hidden.length) {
    headline.textContent = 'No Gemini found on this page yet. 🎉';
  } else {
    const n = status.hidden.length;
    headline.innerHTML = '';
    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = String(n);
    headline.append(count, ` AI feature${n === 1 ? '' : 's'} hidden on this page`);
    for (const id of status.hidden) {
      const li = document.createElement('li');
      li.textContent = ruleTitle(id);
      list.append(li);
    }
  }
}

$('enabled').addEventListener('change', async (e) => {
  await browser.storage.sync.set({ enabled: e.target.checked });
  setTimeout(load, 150);
});

$('app-enabled').addEventListener('change', async (e) => {
  const status = await browser.tabs.sendMessage(tab.id, { type: 'degemini:get-status' });
  const apps = { ...settings.apps, [status.app]: e.target.checked };
  await browser.storage.sync.set({ apps });
  setTimeout(load, 150);
});

$('peek').addEventListener('click', async () => {
  const status = await browser.tabs.sendMessage(tab.id, { type: 'degemini:peek' });
  render(status);
});

$('options').addEventListener('click', () => browser.runtime.openOptionsPage());

load();
