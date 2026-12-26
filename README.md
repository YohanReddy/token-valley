# Token Valley

An interactive miniature of the AI boom. Scrub from the 1971 apricot orchards to 2026, click buildings, start your own company.

Inspired by [Han Wang's remake of the *Silicon Valley* intro for 2026](https://x.com/handotdev/status/2136137381220917262). This one is a separate, playable build with its own title, layout, models, palette and sound. All geometry is generated in code; there are no downloaded 3D models or textures.

Company names, logos and mascots belong to their owners. They are used here for commentary and satire, and nobody shown is affiliated with or endorses this project.

    npm install
    npm run dev      # http://localhost:5188
    npm run build    # dist/index.html, one self-contained file you can open or host anywhere

## Where things live
- `src/hq1.ts` – the ten giants: building, year, jokes and status line for each
- `src/hq2.ts` – AI labs, chips, inference, robots, search and enterprise
- `src/hq3.ts` – developer tools and the smaller startups. Add or remove a company in one of these three files
- `src/yards.ts` – the land around each building: products, sub-products, mascots and signs
- `src/mascots.ts` – Clawd, Clippy, Octocat and friends
- `src/logos/` – company and product logos as SVG, turned into solid signs at load
- `src/history.ts` – what each company was worth and when, the timeline's calendar, and how value turns into land
- `src/layout.ts` – districts, plus position, value and plot size for every company
- `src/city.ts` – streets, the TOKEN VALLEY letter buildings, conveyor, railway, city blocks, traffic
- `src/kit.ts` – geometry kit, painted surface textures, facades, lettering
- `src/parts.ts` – shared pieces: trees, cars, people, signs, roof equipment
- `src/ao.ts` – contact shadows
- `src/main.ts` – timeline, camera, light, simulation, input, saved progress, and the four quality levels slow devices step down through
- `src/music.ts` – the theme: an original tune whose arrangement follows the timeline, tape-stopping at each crash. Played live, no audio files
- `src/hud.ts` – the sticker logo and the timeline, a strip of valley that gets built as you drag
- `src/audio.ts` – sound effects and the Sound button
- `src/boot.ts` – the loading screen. `vite.config.ts` puts it ahead of the fonts and the program in the built file, so it shows within the first 11 KB

## Good to know
- Gags found, the startup's name and its floors are kept in the browser (`localStorage`, key `tokenvalley`). Returning visitors skip the Start screen and the intro. Clear that key to see them again
- Sound is on by default, but browsers only allow it after a click: the Start button on a first visit, the first click or key after that
- `H` hides the controls. Stop motion is off until someone turns it on
- The startup lot opens an X message to @yohannreddy. The account number is `DM` in `src/main.ts`

## Status lines
Checked 26 December 2026 against OfficeChai (Nov 2026), AI Funding Tracker (20 Dec 2026) and launch-day IPO coverage. Private valuations are press-reported and trackers disagree on some (Perplexity $21B vs $35B, Cognition $48B vs $78B).

## Deploy

Live at https://tokenvalley.space (Cloudflare Workers static assets, configured in `wrangler.jsonc`).

```bash
npm run build && npx wrangler deploy
```

## License

The code is [MIT](LICENSE). It does not cover company names, logos (including everything in `src/logos/`) or mascots, which belong to their owners. The letter shapes in `src/glyphs.json` come from fonts that keep their own licenses.
