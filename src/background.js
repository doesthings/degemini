/*
 * DeGemini background: toolbar badge, keyboard shortcuts, first-run page.
 * Chrome runs this as a service worker; Firefox loads it as a background
 * script after rules.js (manifest "background.scripts").
 */
if (typeof importScripts === 'function') importScripts('rules.js');
const { withDefaults } = globalThis.DeGeminiRules;

const BADGE_COLOR = '#1a73e8';
const OFF_COLOR = '#80868b';

async function getSettings() {
  return withDefaults(await chrome.storage.sync.get(null));
}

async function updateBadge(tabId, status) {
  const settings = await getSettings();
  let text = '';
  let color = BADGE_COLOR;
  if (!settings.enabled) {
    text = 'off';
    color = OFF_COLOR;
  } else if (status && status.peeking) {
    text = 'peek';
    color = OFF_COLOR;
  } else if (settings.showBadge && status && status.active && status.hidden.length) {
    text = String(status.hidden.length);
  }
  try {
    await chrome.action.setBadgeBackgroundColor({ tabId, color });
    await chrome.action.setBadgeText({ tabId, text });
  } catch (_) { /* tab closed */ }
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg && msg.type === 'degemini:status' && sender.tab) {
    updateBadge(sender.tab.id, msg.status);
  }
});

// Global on/off badge state.
chrome.storage.onChanged.addListener(async (changes, area) => {
  if (area !== 'sync' || !changes.enabled) return;
  const enabled = changes.enabled.newValue !== false;
  await chrome.action.setBadgeBackgroundColor({ color: enabled ? BADGE_COLOR : OFF_COLOR });
  await chrome.action.setBadgeText({ text: enabled ? '' : 'off' });
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'toggle-enabled') {
    const s = await getSettings();
    await chrome.storage.sync.set({ enabled: !s.enabled });
  } else if (command === 'peek') {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;
    try {
      const status = await chrome.tabs.sendMessage(tab.id, { type: 'degemini:peek' });
      updateBadge(tab.id, status);
    } catch (_) { /* not a Google tab */ }
  }
});

chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.runtime.openOptionsPage();
});
