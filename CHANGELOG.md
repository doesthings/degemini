# Changelog

## Unreleased

- **Search:** the AI Mode side bar now has its own switch, separate from the AI Mode tab and buttons. If you had AI Mode switched off, the side bar stays visible too.

## 2.3.0 — 2026-12-10

Many more Gemini features, with Gemini-related selectors adapted from [Stevo's AI Blocklist](https://github.com/Stevoisiak/Stevos-AI-Blocklist) (MIT) and checked against live pages.

- **Gmail:** the header Ask Gemini wrapper (previously left behind), the Help me write icon and prompt in compose, the Summarize card, Gemini's AI summary in Gmail search, the Gemini promo banner.
- **Drive:** the header Ask Gemini button (previously still visible), Help me organize / Suggest file moves, the AI Overview search wrapper, Gemini in the PDF viewer, Audio Overview, Gemini promos.
- **Docs, Sheets, Slides, Forms:** the Gemini header button, floating Help me write and Refine, Tools › Gemini, Sheets' Gemini formula fixes and AI column, Slides' generate-slide rail, Help me visualize and Beautify this slide, the Forms Gemini popup.
- **Search:** the AI Mode button in the search box, the AI Mode tools under it (Create images, Ask about files, Brainstorm), the AI Mode sidebar and history, AI-generated topic descriptions.
- **YouTube:** Ask questions and the AI summary in descriptions, Ask about this video, Ask YouTube search and chip, live-chat summaries.
- **Maps:** Ask Maps in the rail and settings, the Ask anything dialog, Gemini review summaries.
- **New switch: Gemini promos** — Try Gemini callouts, upsell banners, the Gemini tile in the app launcher and Get a Google AI plan in the account menu (runs in Google's launcher frames). Chat's Summarize with Gemini and Classroom's Gemini tab.
- **Fix:** the Google homepage logo is never hidden when a doodle links to AI Mode.
- **Sturdier:** a CSS selector a browser rejects is skipped instead of stopping the scan.

## 2.2.0 — 2026-12-10

- **All 187 Google Search domains** (from Google's own list; `npm run domains` refreshes it). Previously 58; google.cat and many others were missed.
- **New apps:** Google Maps (“Ask Maps” button and promo card), YouTube (the Gemini “Ask” button and chat panel), Google Photos (“Ask Photos”, “Help me edit”) and Google Forms (“Help me create a form”, Gemini panel). Each has its own switch.
- **Runs inside embedded Google frames** too; only the top page reports to the badge and popup.
- **Icon-proof labels:** icon-font glyphs and icon ligature text (“spark”, “auto_awesome”) no longer stop a button's label from matching.
- **Firefox for Android** (142+) declared as supported.
- README troubleshooting for Opera's search-page setting, incognito/private windows and site access.

## 2.1.2 — 2026-12-10

Tested against Google Search designs in English, Dutch, German, French, Japanese and Hebrew, signed in and signed out, on desktop and the mobile site.

- AI Overviews are hidden whole (source cards, “Show all”, the “Ask anything” box) even when the CSS marker is missing, and in the mobile/“inside the results” designs.
- Second AI blocks further down the results (seen in Japanese, German and Hebrew) are hidden too.
- Hebrew “תקציר מ-AI” heading recognised.
- New [layout probe](https://doesthings.github.io/degemini/layout-probe.js) for bug reports: paste into the console, get a privacy-safe report of what DeGemini sees.

## 2.1.1 — 2026-12-09

- **Sturdier AI Overview removal** ([#2](https://github.com/doesthings/degemini/issues/2)). The overview is now found three independent ways: Google's own overview markers (any language), its heading in ~30 interface languages (tolerant of hyphens, odd spaces and Unicode tricks), and a last-resort text match. It is hidden even when a newer Google layout puts it inside the results list, and the search box, navigation and real results are never touched.
- **AI Mode tab hidden in ~30 languages** (“AI-modus”, “KI-Modus”, “Mode IA”, “AI モード”…), including the new button version without a link.
- “Buy me a coffee” (Ko-fi) link in the popup and settings page.

## 2.1.0 — 2026-12-09

- **Firefox support** (Firefox 140+). Every release now ships `degemini-<version>-chrome.zip` and `degemini-<version>-firefox.zip`, plus a Mozilla-signed `.xpi` once signing keys are set up.
- The “Change shortcuts” button opens Firefox's own shortcut settings.

## 2.0.0 — 2026-12-09

First public release as **DeGemini**.

- One extension for all of Google: Search, Gmail, Docs, Sheets, Slides, Drive, Calendar, Keep, Chat and Meet.
- Google Search: hides AI Overviews (with a multi-language heading fallback) and the AI Mode tab; optional classic Web results (`udm=14`).
- Gmail: hides Ask Gemini, the Gemini panel, Help me write and Summarize this email.
- Sheets: hides Summarize this data, Help me create a table and the `=AI()` suggestion.
- Slides: closes the Gemini “Let’s start creating” dialog and hides Create a slide / Generate an image.
- Drive: hides Ask Gemini, Catch me up, Suggest file names and AI Overview search.
- Settings page with per-app and per-feature switches, custom labels and selectors, highlight mode, import/export.
- Popup listing what was hidden on the current page, peek mode, toolbar badge.
- Keyboard shortcuts: Alt+Shift+G (on/off), Alt+Shift+P (peek).
- Never matches inside documents, file lists, emails or search results.

## 1.0.0

Private prototype for Google Docs only (“Gemini Slop Remover”).
