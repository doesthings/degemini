/*
 * DeGemini content script: wires the engine (core.js) to extension storage,
 * the toolbar badge and the popup.
 */
(() => {
  'use strict';
  const { createEngine, detectApp } = globalThis.DeGemini;
  const { withDefaults } = globalThis.DeGeminiRules;

  // Only run on supported Google apps.
  const app = detectApp(location.href);
  if (!app) return;
  // DeGemini also runs inside frames (some Google UI lives in iframes), but
  // only the top page reports to the badge and answers the popup.
  const isTop = window === window.top;

  // Optional: force Google Search's classic "Web" results (udm=14).
  function maybeForceWebResults(settings) {
    if (!isTop || app !== 'search' || !settings.enabled || settings.apps.search === false) return false;
    if (!settings.features.webOnly) return false;
    const u = new URL(location.href);
    if (u.pathname !== '/search' || u.searchParams.has('udm') || u.searchParams.has('tbm')) return false;
    u.searchParams.set('udm', '14');
    location.replace(u.toString());
    return true;
  }

  const engine = createEngine({
    document,
    window,
    url: location.href,
    onChange(status) {
      if (!isTop) return;
      try {
        chrome.runtime.sendMessage({ type: 'degemini:status', status }).catch(() => {});
      } catch (_) { /* extension reloaded; ignore */ }
    },
  });

  // Start hiding immediately with defaults so there is no flash of Gemini UI,
  // then apply the user's real settings a few milliseconds later.
  engine.start(withDefaults(null));

  chrome.storage.sync.get(null, (stored) => {
    const settings = withDefaults(stored);
    if (maybeForceWebResults(settings)) return;
    engine.update(settings);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    chrome.storage.sync.get(null, (stored) => engine.update(withDefaults(stored)));
  });

  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (!msg || typeof msg.type !== 'string') return;
    if (msg.type === 'degemini:get-status' && isTop) reply(engine.status());
    if (msg.type === 'degemini:peek') {
      // Frames follow the top page's peek state, so the whole tab peeks together.
      engine.setPeek(msg.value === undefined ? !engine.isPeeking() : msg.value);
      if (isTop) reply(engine.status());
    }
  });

  // Docs-family apps rebuild parts of the UI on SPA navigation; rescan.
  window.addEventListener('popstate', () => engine.scan());
})();
