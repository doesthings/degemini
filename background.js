/*
 * DeGemini background event page (Firefox MV3).
 *
 * In Firefox, list background scripts in manifest.json instead of calling
 * importScripts(), so rules.js is already loaded here as globalThis.DeGeminiRules.
 */
'use strict';

const { withDefaults } = globalThis.DeGeminiRules;

const BADGE_COLOR = '#1a73e8';
const OFF_COLOR = '#80868b';

async function getSettings() {
  return withDefaults(await browser.storage.sync.get(null));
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
    await browser.action.setBadgeBackgroundColor({ tabId, color });
    await browser.action.setBadgeText({ tabId, text });
  } catch (_) { /* tab closed */ }
}

browser.runtime.onMessage.addListener((msg, sender) => {
  if (msg && msg.type === 'degemini:status' && sender.tab) {
    updateBadge(sender.tab.id, msg.status);
  }
});

// Global on/off badge state.
browser.storage.onChanged.addListener(async (changes, area) => {
  if (area !== 'sync' || !changes.enabled) return;
  const enabled = changes.enabled.newValue !== false;
  await browser.action.setBadgeBackgroundColor({ color: enabled ? BADGE_COLOR : OFF_COLOR });
  await browser.action.setBadgeText({ text: enabled ? '' : 'off' });
});

browser.commands.onCommand.addListener(async (command) => {
  if (command === 'toggle-enabled') {
    const s = await getSettings();
    await browser.storage.sync.set({ enabled: !s.enabled });
  } else if (command === 'peek') {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;
    try {
      const status = await browser.tabs.sendMessage(tab.id, { type: 'degemini:peek' });
      updateBadge(tab.id, status);
    } catch (_) { /* not a Google tab */ }
  }
});

browser.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') browser.runtime.openOptionsPage();
});
