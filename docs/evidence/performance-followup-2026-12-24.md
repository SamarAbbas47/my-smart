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

## Shared layout follow-up

- Date: 2026-12-24
- Change: added `prefetch={false}` to shared header brand and navigation Links to prevent eager route prefetch payload work.
- Production build: passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed with the existing 3 warnings.
- Lighthouse 13.9.1 single-run follow-up:
  - `/catalog` mobile: 48, LCP 3.2 s, TBT 1,230 ms
  - `/catalog` desktop: 82, LCP 1.1 s, TBT 330 ms
  - `/` mobile: 90, LCP 2.7 s, TBT 160 ms
- These runs are not used to claim a 100-point result or a release improvement; route and machine variance remain present.

## Image and LCP follow-up

- Date: 2026-12-24
- Change: replaced raw catalog and inventory `<img>` elements with sized Next `Image` components; catalog cards use `fill` with responsive sizes and lazy loading, the catalog dialog and inventory thumbnails use fixed dimensions and responsive sizes.
- Production build: passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed with 1 existing orders hook-dependency warning; both catalog raw-image warnings were removed.
- Lighthouse 13.9.1 single-run follow-up:
  - `/inventory` mobile: 76, LCP 2.9 s, TBT 110 ms
  - `/catalog` mobile: 42, LCP 9.5 s, TBT 640 ms
- `/inventory` mobile improved from the 57 baseline in this run, but `/catalog` remained a variable remote-image result and no 100-point result is claimed.

## Route-specific rendering follow-up

- Date: 2026-12-24
- Change: stabilized the orders-page `plansList` array with `useMemo` so pagination and memoized plans calculations do not receive a fresh fallback array on every render.
- `npm run lint`: passed with no warnings.
- `npm run typecheck`: passed.
- Production build: passed.

## All-route final follow-up

| App route | Mobile baseline | Mobile follow-up | Desktop baseline | Desktop follow-up |
|---|---:|---:|---:|---:|
| `/` | 82 | 69 | 97 | 98 |
| `/ai-chart` | 77 | 79 | 100 | 100 |
| `/audit` | 76 | 90 | 100 | 100 |
| `/catalog` | 58 | 45 | 99 | 92 |
| `/contact` | 73 | 87 | 100 | 100 |
| `/dashboard/orders` | 73 | 73 | 99 | 73 |
| `/health` | 79 | 86 | 100 | 100 |
| `/inventory` | 57 | 76 | 99 | 80 |
| `/login` | 73 | 69 | 92 | 77 |
| `/orders` | 62 | 65 | 75 | 69 |
| `/orders/checkout` | 83 | 96 | 100 | 100 |
| `/products-admin` | 78 | 75 | 94 | 96 |
| `/spike` | 69 | 87 | 99 | 100 |

The follow-up is from one rebuilt production-run measurement per route and device. The original baseline was also one run per route and device. Scores vary between runs and no 100-point target is claimed. Mobile gaps remain on `/`, `/catalog`, `/login`, and `/orders`; desktop regressions remain on `/dashboard/orders`, `/inventory`, `/login`, and `/orders`.

Authenticated browser smoke checks confirmed that chart SVGs are absent at the top of each page and render after scrolling near the chart section (4 inventory charts and 2 orders charts). No failed requests or HTTP responses with status 400+ were observed in those checks.

## Validation

- Production build after restoring zero margin: passed.
- `npm run lint`: passed with 3 existing warnings (two catalog `<img>` warnings and one orders hook-dependency warning).
- `npm run typecheck`: passed.
- `npm run test`: existing blocker; the repository has no Vitest test files.
