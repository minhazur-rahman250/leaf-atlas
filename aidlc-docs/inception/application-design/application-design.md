# Application design

`data/problems.mjs` (written by hand) + `data/records.json` (GBIF) + `data/photos.json` → `src/lib/data.ts` → Astro pages → static files.

| Part | Job |
|---|---|
| `scripts/fetch-gbif.mjs` | Match each organism, then store country counts, sample places and photo candidates |
| `scripts/fetch-photos.mjs` | Download only the photos that a person checked |
| `src/lib/leaf.ts` | Draw a leaf with any sign |
| `src/lib/map.ts` | Draw the world map at build time |
| `src/pages/` | Finder, signs, problems, places, about |

## Decisions
- **Data is committed, not fetched in the browser.** The site keeps working if GBIF is down.
- **Astro instead of a React app.** This is a reading site. Less script means faster pages and fewer failures.
- **Sample locations are rounded to one decimal degree**, so a private garden is not pinpointed.
