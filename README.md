<div align="center">

<img src="src/icons/icon128.png" width="96" height="96" alt="DeGemini logo">

# DeGemini

**Remove Gemini and AI Overviews from Google Search, Gmail, Docs, Sheets, Slides and Drive.**

A free, open-source extension for **Chrome and Firefox** that hides Gemini buttons, side panels, “Help me write”, AI Overviews and AI Mode, and leaves everything else exactly where it was.

[![CI](https://github.com/doesthings/degemini/actions/workflows/ci.yml/badge.svg)](https://github.com/doesthings/degemini/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/doesthings/degemini?label=download)](https://github.com/doesthings/degemini/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Permissions: storage only](https://img.shields.io/badge/permissions-storage%20only-brightgreen)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20this%20project-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/doesthings)

[**Download**](https://github.com/doesthings/degemini/releases/latest) · [Website](https://doesthings.github.io/degemini/) · [Report missed Gemini UI](https://github.com/doesthings/degemini/issues/new?template=missed-gemini-ui.yml) · [Donate](https://ko-fi.com/doesthings)

<img src="docs/og.png" width="720" alt="DeGemini: Remove Gemini from Google. Works on Search, Gmail, Docs, Sheets, Slides and Drive.">

</div>

---

## What it removes

| App | Hidden by default |
| --- | --- |
| **Google Search** | AI Overviews · the AI Mode tab and buttons · *(opt-in)* always open the classic **Web** results view (`udm=14`) |
| **Gmail** | “Ask Gemini” button and side panel · “Help me write” · “Summarize this email” |
| **Google Docs** | The **Gemini** menu · “Ask Gemini” sparkle · side panel · “Write with Gemini” bar · “Help me write”, “Refine”, Gemini suggestions in menus |
| **Google Sheets** | “Summarize this data” · “Help me create a table” · the `=AI()` function suggestion · Gemini menu and panel |
| **Google Slides** | The “Let’s start creating” Gemini dialog on new decks (closed for you) · “Create a slide” nudges · “Generate an image” |
| **Google Drive** | “Ask Gemini” · “Catch me up” · “Suggest file names” · AI Overview search button |
| **Calendar, Keep, Chat, Meet** | “Ask Gemini” button and Gemini side panel |

Every line is a separate switch. Keep Gemini in Gmail but not in Docs, or hide AI Overviews but keep AI Mode — it’s up to you.

## Features

- **One extension for all of Google.** Search, Gmail, Docs, Sheets, Slides, Drive, Calendar, Keep, Chat and Meet.
- **Per-app and per-feature switches**, plus a master switch.
- **Peek**: show Gemini on the current tab for a moment, without turning anything off.
- **Keyboard shortcuts**: <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>G</kbd> turns DeGemini on or off, <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> peeks. Change them at `chrome://extensions/shortcuts` (Firefox: *about:addons* → ⚙ → Manage Extension Shortcuts).
- **Your own rules**: add button labels (in any language) or CSS selectors when Google ships something new.
- **Highlight mode**: outline what DeGemini catches in red instead of hiding it.
- **Badge** with the number of AI features hidden on the current page, and a popup that lists them.
- **Never touches your content.** Labels are only matched on buttons and menu items, never inside documents, spreadsheets, slides, file lists, emails or search results — a file called “Gemini notes” stays put.
- **No flicker, no lag.** Known UI is hidden with CSS before it paints; a batched observer catches the rest and sits at zero CPU when the page is idle.
- **Tidy menus.** Removing an item never leaves two separator lines in a row.
- **Import / export** your settings as JSON. Settings sync across your browser profile.

## Install

### Chrome, Edge, Brave, Arc, Opera, Vivaldi

1. Download `degemini-x.y.z-chrome.zip` from the [latest release](https://github.com/doesthings/degemini/releases/latest) and unzip it.
2. Open `chrome://extensions` and switch on **Developer mode** (top right).
3. Click **Load unpacked**, pick the unzipped folder, and reload your Google tabs.

Any Chromium browser, version 110 or newer.

### Firefox

Download `degemini-x.y.z-firefox.xpi` from the [latest release](https://github.com/doesthings/degemini/releases/latest) and open it in Firefox (drag it onto a window, or *about:addons* → ⚙ → **Install Add-on From File**). Firefox 140 or newer.

The `.xpi` is signed by Mozilla, so it stays installed after a restart.

### Chrome Web Store / Firefox Add-ons

Coming soon.

## Privacy

DeGemini runs entirely in your browser.

- The only permission is **`storage`**, for your settings.
- **No network requests**, no analytics, no accounts, no remote code.
- It changes how Google pages look; it never reads, stores or sends your documents, emails or searches.

Full policy: [PRIVACY.md](PRIVACY.md).

## FAQ

**How do I remove Gemini from Google Docs?**
Install DeGemini. The Gemini menu, sparkle button, side panel, “Write with Gemini” bar and “Help me write”/“Refine” items disappear as soon as a document opens.

**Can I turn off AI Overviews in Google Search?**
Google has no setting for it. DeGemini hides the AI Overview block and the AI Mode tab, and can optionally open every search in the classic Web view.

**How do I turn off Gemini in Gmail?**
DeGemini hides the “Ask Gemini” button, the Gemini side panel, “Help me write” and “Summarize this email”.

**Does this turn Gemini off in my Google account?**
No. DeGemini removes the buttons and panels from the page; it doesn’t change your account. Google Workspace administrators can turn Gemini off for an organization in the Google Admin console.

**Gemini came back after a Google update.**
Google renames things often. [Open an issue](https://github.com/doesthings/degemini/issues/new?template=missed-gemini-ui.yml) with the button text and a screenshot, and meanwhile add the label under **Settings → Advanced**.

## Development

```bash
git clone https://github.com/doesthings/degemini.git
cd degemini
npm install
npm run check   # lint + tests + build → dist/degemini-<version>-{chrome,firefox}.zip
```

Load `src/` with **Load unpacked** in Chrome, or `about:debugging` → **Load Temporary Add-on** → `src/manifest.json` in Firefox, while developing.

```
src/
  rules.js        every Gemini feature DeGemini knows, one entry each ← start here
  core.js         the engine: matching, hiding, separator cleanup (no extension APIs)
  content.js      wires the engine to storage, the popup and the badge
  background.js   badge, keyboard shortcuts
  popup/, options/
tests/            jsdom tests built from real Google markup, including false-positive traps
docs/             the website (GitHub Pages)
```

Adding support for new Gemini UI is usually one line in [`src/rules.js`](src/rules.js) plus a fixture in [`tests/engine.test.js`](tests/engine.test.js). See [CONTRIBUTING.md](CONTRIBUTING.md).

## Support DeGemini

DeGemini is free and always will be. If it made Google a little calmer for you, you can buy me a coffee. It keeps the rules up to date as Google ships new AI buttons.

<div align="center">

[![Support on Ko-fi](https://img.shields.io/badge/Ko--fi-Buy%20me%20a%20coffee-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/doesthings)
[![Star on GitHub](https://img.shields.io/badge/Star%20on%20GitHub-%E2%AD%90-yellow?style=for-the-badge&logo=github)](https://github.com/doesthings/degemini)

</div>

## License

[MIT](LICENSE). DeGemini is not affiliated with or endorsed by Google. Gemini and Google are trademarks of Google LLC.
