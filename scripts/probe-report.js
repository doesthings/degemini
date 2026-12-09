// Layout report for a Google page, appended to rules.js + core.js by
// scripts/build.mjs to make docs/layout-probe.js. Paste that file into the
// browser console on a Google page. It changes nothing on the page and prints
// a short JSON report: page structure and what DeGemini would hide. It never
// includes URLs, search terms, result text or anything you typed.
(function () {
  const Rules = globalThis.DeGeminiRules;
  const Core = globalThis.DeGemini;
  const doc = document;
  const app = Core.detectApp(location.href);
  const rules = Core.activeRules(Rules.withDefaults(null), app);
  const vis = (e) => !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
  const tag = (e) =>
    e.tagName.toLowerCase() +
    (e.id && !/^_|\d{3}/.test(e.id) ? '#' + e.id : '') +
    (e.getAttribute('role') ? '[role=' + e.getAttribute('role') + ']' : '') +
    (e.getAttribute('jscontroller') ? '[jsc=' + e.getAttribute('jscontroller') + ']' : '') +
    (e.getAttribute('jsname') ? '[jsn=' + e.getAttribute('jsname') + ']' : '') +
    (e.hasAttribute('data-aioc') ? '[data-aioc]' : '');
  const path = (e, stop) => { const out = []; for (let n = e; n && n !== stop && n !== doc.body; n = n.parentElement) out.push(tag(n)); return out.reverse(); };

  const report = {
    degemini: '__VERSION__',
    app,
    lang: doc.documentElement.lang,
    width: innerWidth,
    mobile: /Android|iPhone|Mobile/.test(navigator.userAgent),
    installed: doc.documentElement.classList.contains(Core.ON_CLASS),
    page: { rso: !!doc.querySelector('#rso'), main: !!doc.querySelector('[role="main"]'), centerCol: !!doc.querySelector('#center_col') },
    rules: {},
  };

  for (const rule of rules) {
    const r = { selectors: {}, labels: [], blocks: [] };
    for (const sel of rule.selectors || []) {
      const n = doc.querySelectorAll(sel).length;
      if (n) r.selectors[sel] = n;
    }
    if (rule.labels && rule.labels.length) {
      for (const el of doc.querySelectorAll(Core.CONTROLS)) {
        const label = Core.labelOf(el);
        if (!Core.matchLabel(label, [rule])) continue;
        r.labels.push({ label, el: tag(el), href: el.hasAttribute('href'), userContent: !!el.closest(Core.USER_CONTENT), visible: vis(el) });
      }
    }
    for (const b of rule.blocks || []) {
      const anchorSel = (b.anchors || []).join(',');
      const starts = [...(anchorSel ? doc.querySelectorAll(anchorSel) : [])];
      const heads = [...doc.querySelectorAll(Core.HEADING)].filter((h) => { const t = Core.norm(h.textContent); return t.length <= 60 && b.heading && b.heading.test(t); });
      const blocks = new Map();
      for (const s of starts.concat(heads)) { const blk = Core.blockFor(s, anchorSel); if (blk) blocks.set(blk, s); }
      const inBlock = (e) => [...blocks.keys()].some((k) => k.contains(e));
      r.blocks.push({
        anchors: starts.length,
        headings: heads.map((h) => Core.norm(h.textContent)),
        headingPaths: heads.slice(0, 3).map((h) => path(h, doc.querySelector('[role="main"]')).slice(-12)),
        found: [...blocks.keys()].map((k) => ({ el: tag(k), parent: k.parentElement ? tag(k.parentElement) : null, height: Math.round(k.getBoundingClientRect().height), visible: vis(k) })),
        leftoverHeadings: heads.filter((h) => !inBlock(h)).length,
      });
    }
      if (Object.keys(r.selectors).length || r.labels.length || r.blocks.some((x) => x.anchors || x.headings.length)) report.rules[rule.id] = r;
  }

  // Possible misses: visible AI-looking short texts that no rule covers.
  const AIish = /\b(AI|KI|IA|Gemini|ИИ|ШІ)\b|AI\s?(モード|による)|תקציר מ-AI/;
  const hints = new Set();
  for (const el of doc.querySelectorAll(Core.CONTROLS + ',' + Core.HEADING)) {
    // Only what is actually on screen: hidden or collapsed UI isn't a miss.
    if (!vis(el) || el.closest(Core.USER_CONTENT) || el.closest('[data-degemini]')) continue;
    const t = Core.norm(el.getAttribute('aria-label') || el.textContent);
    if (t.length <= 40 && AIish.test(t)) hints.add(t + ' ← ' + tag(el));
    if (hints.size >= 15) break;
  }
  report.unmatchedAiLooking = [...hints].filter((h) => !Object.values(report.rules).some((r) => r.labels.some((l) => h.startsWith(l.label))));

  const json = JSON.stringify(report, null, 1);
  try { if (typeof copy === 'function') copy(json); } catch (_) {}
  console.log('%cDeGemini layout report (copied to clipboard if your browser allows):', 'font-weight:bold');
  console.log(json);
  return report;
})();
