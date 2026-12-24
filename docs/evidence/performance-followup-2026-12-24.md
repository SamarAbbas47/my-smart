# Chart deferral performance follow-up

- Date: 2026-12-24
- Routes: `/inventory` and `/dashboard/orders`
- Lighthouse: 13.9.1, local production build, guest session
- Backend: unchanged
- Measurement note: each score below is a single lab run; results varied noticeably between runs.

| Route / device | Baseline score | Zero-margin chart deferral | `-240px` bottom-margin trial |
|---|---:|---:|---:|
| `/inventory` mobile | 57 | 67 | 51 |
| `/inventory` desktop | 99 | 88 | 66 |
| `/dashboard/orders` mobile | 73 | 71 | 65 |
| `/dashboard/orders` desktop | 99 | 88 | 74 |

| Route / device | Baseline LCP / TBT | Zero-margin LCP / TBT | `-240px` trial LCP / TBT |
|---|---|---|---|
| `/inventory` mobile | 4.8 s / 1,350 ms | 4.2 s / 670 ms | 5.1 s / 2,730 ms |
| `/inventory` desktop | — | 1.3 s / 230 ms | 1.6 s / 670 ms |
| `/dashboard/orders` mobile | — / 1,740 ms | 3.4 s / 930 ms | 3.2 s / 1,820 ms |
| `/dashboard/orders` desktop | — | 0.3 s / 290 ms | 0.3 s / 600 ms |

The stricter `rootMargin: "0px 0px -240px 0px"` trial was not retained: all four single-run scores were lower than the zero-margin runs. The shared observer is restored to `rootMargin: "0px"`. The zero-margin change improved the inventory mobile result and mobile blocking time, but the desktop scores remain below baseline; neither the 100-point target nor an across-the-board improvement is claimed.

Authenticated browser smoke checks confirmed that chart SVGs are absent at the top of each page and render after scrolling near the chart section (4 inventory charts and 2 orders charts). No failed requests or HTTP responses with status 400+ were observed in those checks.

## Validation

- Production build after restoring zero margin: passed.
- `npm run lint`: passed with 3 existing warnings (two catalog `<img>` warnings and one orders hook-dependency warning).
- `npm run typecheck`: passed.
- `npm run test`: existing blocker; the repository has no Vitest test files.
