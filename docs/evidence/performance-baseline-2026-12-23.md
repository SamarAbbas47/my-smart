# Front-end performance baseline

- Date: 2026-12-23
- Target: local production build at `http://127.0.0.1:3000`
- Lighthouse: 13.9.1
- Chrome: 159.0.8154.59
- Audits: Performance category only; one run per route and device
- Devices: Lighthouse mobile emulation and desktop preset
- Session: guest; protected data endpoints returned 401, so owner-only page data was not loaded

These are local lab results, not a PageSpeed Insights measurement of a deployed site. Scores vary with machine load, network, cache, and page state. The goal of 100 is a target, not a guaranteed outcome.

| App route | Mobile | Desktop |
|---|---:|---:|
| `/` | 82 | 97 |
| `/ai-chart` | 77 | 100 |
| `/audit` | 76 | 100 |
| `/catalog` | 58 | 99 |
| `/contact` | 73 | 100 |
| `/dashboard/orders` | 73 | 99 |
| `/health` | 79 | 100 |
| `/inventory` | 57 | 99 |
| `/login` | 73 | 92 |
| `/orders` | 62 | 75 |
| `/orders/checkout` | 83 | 100 |
| `/products-admin` | 78 | 94 |
| `/spike` | 69 | 99 |
| **Mean** | **72.3** | **96.5** |

## Largest measured mobile gaps

- `/catalog`: Performance 58, LCP 4.7 s, TBT 1,200 ms.
- `/inventory`: Performance 57, LCP 4.8 s, TBT 1,350 ms.
- `/orders`: Performance 62, LCP 3.7 s, CLS 0.27.
- `/dashboard/orders`: TBT 1,740 ms.

The reports identify main-thread blocking and LCP as the largest weighted mobile opportunities on the lowest-scoring routes. The desktop baseline is already high on most routes; `/orders` is the lowest desktop result at 75.

## Validation state

- `npm run build`: passed.
- `npm run lint`: passed with 3 existing warnings (two raw `<img>` warnings in catalog and one `plansList` hook-dependency warning in orders).
- `npm run typecheck`: passed.
- `npm run test`: not green; Vitest reports no test files. This is an existing project blocker.
