# Changelog

## Unreleased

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
