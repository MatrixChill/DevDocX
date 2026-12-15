# Testing and evidence — 0.69.0 public edition

Updated: 2026-12-15. Results below were measured on this machine (Windows, Node 24.13.0,
npm 11.6.2) from measured runs. Nothing in this file is inferred from an earlier release.

## Public-edition gates

Run in the clean public export with `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off`:

| Gate | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | **pass**, 0 errors |
| Lint | `npx eslint .` | **pass**, 0 errors / 0 warnings |
| Unit/integration | `npx vitest run` | **676 passed**, 91 files, 0 failed |
| Production build | `npm run build` | **exit 0** |
| Dependency audit | `npm audit --audit-level=high` | **0 vulnerabilities** |
| Runtime policy | `POST /api/chat` | **503** `{"error":"disabled",...}` |
| Runtime policy | `POST /api/playground` | **503** `{"error":"network-disabled"}` |
| Runtime policy | `GET /api/ai/health` | **200** `configured:false`, `mode:"local"` |
| Routes | `/`, `/library`, `/assistant`, `/mixer`, `/open-source`, `/brands`, `/library/coverage`, `/workspace`, `/systems`, `/manifest.webmanifest`, `/sw.js`, `/api/palette?q=react` | **200** |
| Security headers | production server response | CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, Referrer-Policy, Permissions-Policy, COOP/CORP present |

The unit count differs from the 0.69.0 development seed (680/680) because the brand-marks and
preview-capture suites were consolidated for the public asset policy: with zero captures and
zero stored brand marks, the Public edition tests the monogram/pending-preview behaviour
instead of third-party file counts. No assertions were skipped or weakened to hide a failure.

### Playwright (public edition)

Playwright is run with `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3102` against the public build,
with the web server environment setting `AI_DISABLED=1`, `PLAYGROUND_NETWORK=off` and empty
provider keys. The API Hub test was updated to assert the real public policy: no request is
sent before pressing the send button, one request is sent on press, and the page reports
`network-disabled` instead of a live HTTP response.

- **Chromium:** **202/202 passed** (3.6 min), 0 failures, on the public build at
  `http://127.0.0.1:3102`. The API Hub policy test passed within that run (and a focused rerun
  of `e2e/apis.spec.ts` passed **3/3**).
- **Firefox / WebKit:** the public asset policy changes only removed assets, monograms,
  pending states and test expectations; the three-engine matrix below was executed on the
  0.69.0 development build before creating this clean export, not re-run on the public copy.

### Development seed 0.69.0 (preserved locally, not part of this repository)

| Gate | Result |
| --- | --- |
| Build | `8a7d51b` (`dirty:false`), version 0.69.0; final docs commit `18cadad` |
| `npx tsc --noEmit` / `npx eslint .` | 0 / 0 |
| `npx vitest run` | **680/680** (91 files) |
| Playwright Chromium | **202/202** (229 s) |
| Playwright Firefox | **189 passed + 13 skipped**, 0 failures (268 s) |
| Playwright WebKit | **189 passed + 13 skipped**, 0 failures (424 s) |
| Lighthouse mobile (3 runs/page; 5 on assistant) | median `/` **99** (LCP 1.51 s, TBT 50 ms, CLS 0.031, 667 KiB); `/library` **95** (LCP 2.26 s, TBT 94 ms, 767 KiB); `/assistant` **91** (clean runs **100**; LCP 1.38 s, TBT 375 ms, 450 KiB); `/mixer` **99** (LCP 1.54 s, TBT 22 ms, 456 KiB); accessibility, best practices and SEO **100** on all four |
| Axe 96-state matrix | **96/96 states, 0 violations** (dev-seed matrix; reports were not exported) |
| Assistant quality | 6/6 real answers returned HTTP 200 on the dev seed; not exercised in the public copy because generation is disabled |
| Link verification | latest run on the dev seed: 1,514 rows, 1,462 verification entries (1,185 ok, 242 redirect, 6 error, 26 restricted, 3 TLS), 1,427 reachable, 16 needing review |

Skips in Firefox/WebKit are declared capabilities (View Transitions outside Chromium, WebM
recording outside Chromium, WebGL context-loss extension outside Chromium), not silenced
failures. WebKit is Playwright WebKit, not Safari.

## What the tests cover

- **Unit/integration (Vitest):** catalogue build/dedupe/slug integrity, search and intent,
  taxonomy, assistant origin/body/size guards and local fallback, security request guards,
  SSRF pinned-fetch, icons SVG limits, saved store and collections, mixer/boards exports,
  trails and progress, i18n, brand monogram policy and pending previews.
- **E2E (Playwright):** shell and navigation, search and command palette, resource pages,
  library, Effect Atlas, Creative Mixer, Creative Boards UI flow, Workspace, APIs and
  disabled playground policy, systems, i18n routes, mobile viewports, accessibility smoke,
  PWA and export flows.
- **CI:** `.github/workflows/ci.yml` runs `npm ci`, typecheck, ESLint, Vitest, `npm audit
  --audit-level=high`, production build, then Playwright Chromium with the public-demo env.
  It does not deploy to production.

## Security and privacy checks

- Tracked source and public export scan: no key-shaped values; no `.env.local`, browser
  profiles, traces or temporary files in the repository.
- The public export was created with a fresh Git history (`git init -b main`), so old
  development history and the original third-party assets are not present in it.
- Public policy confirmed live: `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off` return 503 on the
  generation and network routes with no outbound call.
- `npm audit --audit-level=high`: 0 vulnerabilities in the lockfile.

## What was not verified

- A real Vercel build/deployment before the public preview step; it will be recorded here
  after the Vercel preview is available and verified.
- Real Safari, Edge, iOS, physical phone, physical GPU and screen-reader review.
- A strict CSP without `'unsafe-inline'`.
- A distributed/global AI rate limiter (AI stays disabled publicly).
- Independent security audit, penetration test or load test.
- Lighthouse on the public edition and on Vercel; the Lighthouse numbers above are from the
  development seed build and are labelled as such.
- Link availability beyond HTTP reachability, or licence facts beyond cited sources.

## Reproduce

```bash
npm ci
npm run typecheck && npm run lint && npm test && npm run build
npm audit --audit-level=high
AI_DISABLED=1 PLAYGROUND_NETWORK=off npx next start --hostname 127.0.0.1 --port 3000
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 npx playwright test --project=chromium --workers=1
```
