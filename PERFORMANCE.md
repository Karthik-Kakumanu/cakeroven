# Performance baseline and regression protection

## Measured baseline comparison

Saved Lighthouse runs (`artifacts/lighthouse-desktop.json` and `artifacts/lighthouse-mobile.json`) captured against a local production server (`next start`):

### Initial baseline (2026-12-06)
| Profile | Score | FCP | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop | 54 | 1.1s | 1.3s | 300ms | 0.493 |
| Mobile | 26 | 1.2s | 5.7s | 1,160ms | 0.443 |

### Latest verified local production run (2026-12-10)
| Profile | Score | FCP | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop | 100 | 0.3s | 0.6s | 0ms | 0.000 |
| Mobile (simulated 3G/4G & 4x CPU) | 88 | 1.1s | 3.3s | 240ms | 0.000 |

- First Load JS on `/` decreased from `179 kB` to `131 kB` (`-48 kB`); `/menu` decreased from `163 kB` to `125 kB` (`-38 kB`).
- Warm SPA desktop route transitions measured `134ms` (`/ → /menu`), `205ms` (`/menu → /cakes`), `229ms` (`/cakes → /rewards`), and `207ms` (`/rewards → /`).

## Release checks

```powershell
npm.cmd run lint
npx.cmd tsc --noEmit
npm.cmd run build
npm.cmd run test:pricing
npm.cmd run test:cart
node scripts/verify-official-menu.cjs
npm.cmd run verify
npm.cmd run test:e2e
npm.cmd run test:navigation
npm.cmd run test:perf:budget
```

## Engineering budgets

- Tightened CI regression gates enforced by `scripts/performance-budget.cjs`:
  - Desktop: Performance >= `90`, LCP <= `1200ms`, CLS <= `0.05`, TBT <= `150ms`.
  - Mobile: Performance >= `80`, LCP <= `3600ms`, CLS <= `0.05`, TBT <= `350ms`.
- No failed public-route smoke tests, broken image loads, horizontal overflows, or `< 16px` mobile form inputs (`tests/e2e/responsive-audit.spec.ts`).
- Internal links are covered by `tests/e2e/navigation.spec.ts`; the test asserts that primary navigation changes the URL without requesting a new document.
- Playwright runs the same standalone production server used by Hostinger (`node .next/standalone/server.js`), avoiding dev-server behavior and the unsupported `next start` warning with `output: 'standalone'`.

## Known limitations

- This folder is not a Git working tree in the current environment, so commit history and external CI provider workflows could not be inspected.
- Simulated mobile 4G Lighthouse runs currently measure `3.3s` LCP (`88` score) on local Node without a CDN edge cache; achieving `95+` Mobile Performance under throttled 4G requires edge CDN caching and production backend hosting.
- Local single-process Windows `next start` load tests passed `0` errors up to `50–100` concurrent connections (`10/50/100` on `/`), but hit socket reset limits at `250–500` concurrent keep-alive connections (`3,787` / `3,603` errors); supporting 500+ concurrent users requires production multi-instance hosting behind a CDN/reverse proxy.
