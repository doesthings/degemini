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

## Development

```bash
npm install
npm test          # jsdom unit tests
npm run lint      # syntax-check src/
npm run build     # dist/degemini-<version>.zip
```

Load `src/` via `chrome://extensions` → **Load unpacked** to try changes live.

## Releasing

1. Bump `version` in both `src/manifest.json` and `package.json` (a test checks they match) and add a `CHANGELOG.md` entry.
2. Tag and push: `git tag v2.0.1 && git push --tags`. The release workflow builds the zip and publishes a GitHub release.
