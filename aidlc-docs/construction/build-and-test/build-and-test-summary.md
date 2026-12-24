# Build and test

| Check | Covers |
|---|---|
| `npm run check` | Types in all pages |
| `npm test` | 71 checks: complete entries, records for each organism, thin records explained, photo licences |
| `npm run test:e2e` | 22 checks at 1280 px and 375 px: finder, reload, no JavaScript, axe accessibility, no sideways scroll, no failed requests |

All of these passed locally on 2026-12-24. CI runs them on every push and deploys only when they pass.

Not tested: old browsers, screen readers by hand, and the advice itself by an agronomist.
