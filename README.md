# THE SPARKs

A small English/Thai web app for finding an original line to reflect on. [Open the app](https://dpine8302.github.io/THE-SPARKs/).

Type a mood or topic such as "stressed", "a dream", "lost", "กลัว", or "เหงา" and press Enter. Recognized themes select from matching curated lines; other inputs use a general collection. The same theme and language don't repeat a line on consecutive requests. Theme and language settings are saved locally; your input is never sent to a service.

The public version does not generate text with AI and requires no key or backend. The earlier Gemini prototype is kept as historical source in `index.tsx` and is not loaded by the site; do not inject a private Gemini key into a public client bundle.

Serve the root as static files, e.g. `python3 -m http.server 8000`. GitHub Pages serves `index.html` and `sparks.js` directly. For a Vite dev server: `npm install && npm run dev`.

## Two editions

- [THE SPARKs](https://dpine8302.github.io/THE-SPARKs/) — original bilingual mood-based collection, with dark mode and saved language preference.
- [Timeless Sparks](https://dpine8302.github.io/THE-SPARKs/timeless/) — existing inf-Motivation edition, with its distinct design, suggested topics and quote library. The original [inf-Motivation site](https://dpine8302.github.io/inf-Motivation/) remains available and its repository/history has not been changed.

Both editions use their existing on-device quote libraries by default. The version switch uses relative navigation, including when built by Vite or hosted at a GitHub Pages repository subpath. Your input is not submitted to an AI service on the public site.

The Timeless frontend was imported from `DPINE8302/inf-Motivation@ac9e9eb54fb5145cb7e63474941e45843322401d`. Its original backend source and dependency manifests are preserved in `legacy-backend/` for reference; they are not part of the public Vite build. On a separately configured private server with the historical same-origin `/api/get-quote` endpoint, append `?backend=1` to the Timeless route to opt in. Do not deploy or commit credentials. The historical Gemini model/API has not been verified; no backend or AI capability is promised. If that endpoint fails, the local library is used.

`npm run build` produces both editions in `dist/`. Browser smoke checks (local static subpath, EN/TH, repeated quotes, theme, navigation and narrow viewports) are in `tests/smoke.py`; see its header for prerequisites.
