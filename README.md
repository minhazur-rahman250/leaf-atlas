# Leaf Atlas

Pick what you see on a leaf. Get the likely problem, how to fix it, and where in the world it is recorded.

**Live site: https://minhazur-rahman250.github.io/leaf-atlas/**

![Leaf Atlas home page: sixteen drawn leaves, each showing one sign](docs/home.png)

- **62 leaf problems**: fungi, water moulds, bacteria, viruses, insects, mites, missing nutrients and growing conditions
- **16 visual signs** to choose from, each drawn in code, so you do not need to know the name of the disease
- **235 countries and territories** with records from [GBIF](https://www.gbif.org), including sample states and regions
- Each problem has look-alikes to rule out, steps for today, prevention and treatment

## Why it is built this way

| Need | Choice |
|---|---|
| Opens on a weak connection in a field | [Astro](https://astro.build) builds plain HTML. The finder is the only script. |
| Works when JavaScript fails | Every sign is a real link to its own page |
| Easy to correct | All advice is in one file, `data/problems.mjs` |
| Honest about gaps | Pages say when records are too few for a map, or when no photo could be verified |

## Run it

You need Node.js 22 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:4321/leaf-atlas/.

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `dist/` |
| `npm run check` | Checks the types |
| `npm test` | Checks the catalogue, records and photo licences |
| `npm run test:e2e` | Uses the built site in a browser, on desktop and phone sizes, with accessibility checks |
| `npm run data` | Downloads fresh GBIF records and photos |

After `npm run data`, look at the photos before you publish. `scripts/fetch-photos.mjs` picks them by position, and that position can change when GBIF adds records.

## Limits

- 62 problems is a useful set, not every leaf problem in the world.
- GBIF shows where people have shared records. No record does not mean the problem is absent.
- The advice summarises common practice and has not been reviewed by an agronomist. Check local rules before spraying.

## Data and licences

Code is [MIT](LICENSE). Occurrence records come from GBIF and its data publishers. Photos are CC0 or CC BY; `data/photos.json` lists the author, licence and source page of each one.

The project followed the AWS AI-DLC method. Its requirements, design and test record are in [`aidlc-docs/`](aidlc-docs/).
