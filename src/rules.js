/*
 * DeGemini rule catalogue.
 *
 * Every Gemini / AI feature DeGemini knows about lives here, so supporting a
 * new piece of Google UI is usually a one-line change. Each rule has:
 *
 *   id         stable key used in settings (never rename once shipped)
 *   apps       which Google apps it applies to (see APPS below)
 *   title      shown in the options page
 *   selectors  CSS selectors hidden with `display: none` (instant, no flicker)
 *   labels     regexes tested against a button / menu item / tab label, for
 *              UI whose class names are obfuscated. Anchored at the start so
 *              they never match arbitrary text.
 *   blocks     { heading, outside } — find a heading by text and hide the
 *              whole block around it (used for Search's AI Overview)
 *   close      selectors of a close button to click, for modal dialogs where
 *              hiding would leave a dark backdrop behind
 *   defaultOn  false for opt-in rules
 *
 * Labels are only matched on actionable controls, and never inside
 * documents, spreadsheets, slides, file lists, email lists or search results,
 * so a file or email called "Gemini notes" is never touched.
 */
(function (root) {
  'use strict';

  const APPS = [
    { id: 'search', title: 'Google Search' },
    { id: 'gmail', title: 'Gmail' },
    { id: 'docs', title: 'Google Docs' },
    { id: 'sheets', title: 'Google Sheets' },
    { id: 'slides', title: 'Google Slides' },
    { id: 'drive', title: 'Google Drive' },
    { id: 'calendar', title: 'Google Calendar' },
    { id: 'more', title: 'Keep, Chat & Meet' },
  ];

  const WORKSPACE = ['gmail', 'docs', 'sheets', 'slides', 'drive', 'calendar', 'more'];
  const EDITORS = ['docs', 'sheets', 'slides'];

  // "AI Overview" heading in the most common Google UI languages.
  const AI_OVERVIEW = new RegExp(
    '^(' +
      [
        'AI Overview',
        'Vue d[’\']ensemble IA',
        'Übersicht mit KI',
        'Visión general creada por IA',
        'Resumen creado con IA',
        'Panoramica IA',
        'Visão geral criada por IA',
        'AI-overzicht',
        'Przegląd od AI',
        'Обзор от ИИ',
        'AI による概要',
        'AI 摘要',
        'AI 概览',
        'AI 개요',
        'סקירה כללית של AI',
        'סקירה של AI',
        'AI Genel Bakış',
        'Ikhtisar AI',
      ].join('|') +
      ')$',
    'i'
  );

  const RULES = [
    // ── Everywhere in Workspace ─────────────────────────────────────────
    {
      id: 'sidePanel',
      apps: WORKSPACE,
      title: '"Ask Gemini" sparkle button and the Gemini side panel',
      selectors: [
        'button[aria-label="Ask Gemini"]',
        '[class*="appsElementsSidekickEntryPoint"]',
        '.appsElementsSidekickRoot',
        '.docsSidekickSideSheetRoot',
      ],
      labels: [/^ask gemini\b/i],
    },
    {
      id: 'writingTools',
      apps: ['gmail', ...EDITORS],
      title: '"Help me write", "Refine", "Polish" and Gemini suggestion items',
      selectors: [],
      labels: [
        /^help me (write|create|organi[sz]e|visuali[sz]e|schedule)\b/i,
        /^refine\b/i,
        /^polish\b/i,
        /^(accept|reject)( all)? gemini suggestions?\b/i,
        /^gemini (search )?settings\b/i,
      ],
    },

    // ── Docs / Sheets / Slides ──────────────────────────────────────────
    {
      id: 'geminiMenu',
      apps: EDITORS,
      title: '"Gemini" menu in the menu bar',
      selectors: ['#docs-gemini-menu'],
      labels: [/^gemini$/i],
    },
    {
      id: 'promptBar',
      apps: EDITORS,
      title: '"Write with Gemini" prompt bar at the bottom of the page',
      selectors: [
        '.kixWizBarkickWrapper',
        '.kixWizBarkickContainer',
        '[class*="appsElementsSidekickBarkick"]',
      ],
      labels: [
        /^write with gemini\b/i,
        /^(show|hide|expand|collapse) (the )?gemini (bottom )?bar\b/i,
      ],
    },
    {
      id: 'aiNudges',
      apps: EDITORS,
      title: 'Floating AI nudges ("Create a slide", "Help me create a table"…)',
      selectors: [
        '[class*="appsElementsGenerativeAiNudge"]',
        '[class*="GenerativeaiNudges"]',
        '#canvas-nudge-surface',
        '.building-blocks-sidekick-entrypoint-button',
      ],
      labels: [/^create a slide$/i, /^help me create a table\b/i],
    },
    {
      id: 'startDialog',
      apps: EDITORS,
      title: 'Gemini "Let\'s start creating" dialog on new files (closed automatically)',
      selectors: [],
      labels: [],
      close: ['.getting-started-dialog-gemini .getting-started-dialog-close'],
    },
    {
      id: 'imageGen',
      apps: ['slides', 'docs'],
      title: '"Generate an image" buttons',
      selectors: [],
      labels: [/^generate (an )?image\b/i, /^create image\b/i],
    },
    {
      id: 'sheetsAi',
      apps: ['sheets'],
      title: '"Summarize this data" button and the =AI() function suggestion',
      selectors: ['.FormulaBarContainerGeminiSummarizeButton', '.ai-standard-menu-item'],
      labels: [/^summari[sz]e this data\b/i],
    },

    // ── Drive ───────────────────────────────────────────────────────────
    {
      id: 'driveAi',
      apps: ['drive'],
      title: '"Catch me up", "Suggest file names", "Summarize" and AI Overview search',
      selectors: ['button[aria-label="AI Overview search"]'],
      labels: [
        /^catch me up\b/i,
        /^suggest file names?\b/i,
        /^summari[sz]e (this )?(file|folder|document)s?\b/i,
      ],
    },

    // ── Gmail ───────────────────────────────────────────────────────────
    {
      id: 'gmailSummary',
      apps: ['gmail'],
      title: '"Summarize this email" cards and buttons',
      selectors: [],
      labels: [/^summari[sz]e (this )?(email|thread|conversation)\b/i],
    },

    // ── Google Search ───────────────────────────────────────────────────
    {
      id: 'aiOverview',
      apps: ['search'],
      title: 'AI Overviews at the top of search results',
      selectors: [
        'div[jscontroller="EYwa3d"]',
        '#Odp5De:has(div[jscontroller="EYwa3d"])',
      ],
      labels: [],
      blocks: [{ heading: AI_OVERVIEW, outside: '#rso' }],
    },
    {
      id: 'aiMode',
      apps: ['search'],
      title: '"AI Mode" tab and buttons',
      selectors: ['a[href*="udm=50"]'],
      labels: [/^ai mode$/i, /^dive deeper in ai mode\b/i],
    },
    {
      id: 'webOnly',
      apps: ['search'],
      title: 'Always open the classic "Web" results view (no AI, no widgets)',
      description: 'Adds udm=14 to Google searches. Off by default because it also removes image, video and news carousels.',
      selectors: [],
      labels: [],
      defaultOn: false,
    },
  ];

  const DEFAULT_SETTINGS = {
    enabled: true,
    mode: 'hide', // 'hide' | 'highlight'
    apps: Object.fromEntries(APPS.map((a) => [a.id, true])),
    features: Object.fromEntries(RULES.map((r) => [r.id, r.defaultOn !== false])),
    customSelectors: '',
    customLabels: '',
    showBadge: true,
  };

  /** Fill in anything missing from stored settings (new rules, new apps). */
  function withDefaults(stored) {
    const s = stored && typeof stored === 'object' ? stored : {};
    return {
      ...DEFAULT_SETTINGS,
      ...s,
      apps: { ...DEFAULT_SETTINGS.apps, ...(s.apps || {}) },
      features: { ...DEFAULT_SETTINGS.features, ...(s.features || {}) },
    };
  }

  const api = { RULES, APPS, DEFAULT_SETTINGS, withDefaults, AI_OVERVIEW };
  root.DeGeminiRules = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
