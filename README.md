# THE SPARKs

A small English/Thai web app for finding an original line to reflect on. [Open the app](https://dpine8302.github.io/THE-SPARKs/).

Type a mood or topic such as "stressed", "a dream", "lost", "กลัว", or "เหงา" and press Enter. Recognized themes select from matching curated lines; other inputs use a general collection. The same theme and language don't repeat a line on consecutive requests. Theme and language settings are saved locally; your input is never sent to a service.

The public version does not generate text with AI and requires no key or backend. The earlier Gemini prototype is kept as historical source in `index.tsx` and is not loaded by the site; do not inject a private Gemini key into a public client bundle.

Serve the root as static files, e.g. `python3 -m http.server 8000`. GitHub Pages serves `index.html` and `sparks.js` directly. For a Vite dev server: `npm install && npm run dev`.
