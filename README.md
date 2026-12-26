# Token Valley

An interactive miniature of the AI boom. Scrub from the 1971 apricot orchards to 2026, click buildings, start your own company.

It is an original piece: its own title, layout, models, palette and sound. Company names are plain typeset text used for satire; no logos, show footage, music or title artwork are reproduced.

    npm install
    npm run dev      # http://localhost:5188
    npm run build    # dist/index.html, one self-contained file you can open or host anywhere

## Where things live
- `src/companies.js` – the roster: year, block position, jokes, status line and the building itself. Add or remove a company here.
- `src/companies2.js` – 26 more companies, same format
- `src/companies3.js` – 14 developer-tool companies along Developer Street
- `src/history.js` – what each company was worth and when, the timeline's calendar, and how value turns into land
- `src/layout.js` – districts, plus position, value and plot size for every company; land is drawn to value, neighbours by relationship
- `src/yards.js` – the land around each building: landmarks, props and signs, one design per company
- `src/city.js` – street grid, data centre, conveyor, city blocks, campuses, traffic and lights
- `src/world.js` – geometry kit, signs, title lettering
- `src/main.js` – timeline, camera, simulation, input
- `src/audio.js` – live synth, no audio files

## Status lines
Checked 26 December 2026 against OfficeChai (Nov 2026), AI Funding Tracker (20 Dec 2026) and launch-day IPO coverage. Private valuations are press-reported and trackers disagree on some (Perplexity $21B vs $35B, Cognition $48B vs $78B).

## Deploy

Live at https://tokenvalley.space (Cloudflare Workers static assets, configured in `wrangler.jsonc`).

```bash
npx vite build && npx wrangler deploy
```
