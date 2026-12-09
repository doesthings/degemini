# Contributing to DeGemini

Thanks for helping keep Google quiet. The most useful contribution is telling us about Gemini UI we miss — Google ships new AI buttons all the time.

## Reporting missed Gemini UI

Use the [“Gemini / AI UI that DeGemini missed”](https://github.com/doesthings/degemini/issues/new?template=missed-gemini-ui.yml) issue form. The exact button text and your Google interface language help the most. Please crop anything private out of screenshots.

## Adding a rule

1. Find the element in DevTools. Prefer, in this order:
   - a stable `id` or `aria-label` (e.g. `button[aria-label="Ask Gemini"]`),
   - a readable class name (e.g. `.kixWizBarkickWrapper`),
   - the button's visible label, as an anchored regex (`/^help me write\b/i`).
   Avoid obfuscated class names like `.VYBDae-JX-I` — they change every few weeks.
2. Add it to the right rule in [`src/rules.js`](src/rules.js), or add a new rule with a new, never-reused `id`.
3. Add a fixture to [`tests/engine.test.js`](tests/engine.test.js): a trimmed copy of the real markup, plus at least one ordinary element that must **not** be hidden.
4. Run `npm run check`.

### Rules of thumb

- Labels must be anchored with `^` (a test enforces this) and specific enough not to match normal UI.
- Never hide anything inside user content. `USER_CONTENT` in `src/core.js` lists the containers that are always skipped; extend it if you find a new one.
- Prefer hiding over clicking. Only use `close` for modal dialogs, where hiding would leave a backdrop.

## Testing across Google layouts

Google runs many page designs at once and picks one per browser profile (sign-in state, cookies, language, region, screen width, device). A fix that works on your page may not work on someone else's. To cover them:

- **Vary language and region** with `hl` and `gl`: `https://www.google.de/search?q=warum+ist+der+himmel+blau&hl=de&gl=de`.
- **Signed in vs signed out**: compare your normal profile with a guest/incognito window; they often get different designs.
- **Phone layout**: DevTools → device toolbar (Ctrl+Shift+M) with a phone preset, then reload, so Google serves the real mobile site.
- **Run the layout probe**: paste [`layout-probe.js`](https://doesthings.github.io/degemini/layout-probe.js) (built from `src/` by `npm run build`) into the Console. It changes nothing and prints what this version of DeGemini would hide, any AI heading left over, and AI-looking controls no rule covers. Ask reporters for its output instead of raw HTML.

Layouts seen so far (December 2026), all covered by tests in `tests/engine.test.js`:

| Design | Where the AI Overview sits | Notes |
| --- | --- | --- |
| Classic, signed in | above `#rso`, in `#Odp5De` | `data-aioc`, `jscontroller="EYwa3d"` |
| Signed out | above `#rso` | contains source cards (`a h3`), its own `role="navigation"` and an "Ask anything" box |
| Japanese / German / Hebrew | above `#rso` **and** a second AI block inside `#rso` | |
| Mobile site | inside `#rso` as its own result slot | |
| Left-rail (issue #2) | presumably inside `#rso` | heading-only fallback |

## Development

```bash
npm install
npm test          # jsdom unit tests
npm run lint      # syntax-check src/
npm run build     # dist/degemini-<version>-chrome.zip and -firefox.zip
```

Load `src/` via `chrome://extensions` → **Load unpacked** (Chrome) or `about:debugging` → **Load Temporary Add-on** → `src/manifest.json` (Firefox) to try changes live. `src/manifest.json` carries the keys for both browsers; the build writes a clean manifest for each.

## Releasing

1. Bump `version` in both `src/manifest.json` and `package.json` (a test checks they match) and add a `CHANGELOG.md` entry.
2. Tag and push: `git tag v2.1.1 && git push --tags`. The release workflow builds both zips and publishes a GitHub release. If the repository has the `AMO_JWT_ISSUER` and `AMO_JWT_SECRET` secrets (from addons.mozilla.org → Developer Hub → API keys), it also has Mozilla sign the Firefox build and attaches the installable `.xpi`.
