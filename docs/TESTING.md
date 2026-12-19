# Testing and evidence — DevDocX public edition

## 0.70.2 production-readiness preparation (2026-12-19)

Measured on this machine against the local production build on `127.0.0.1:3115` with
`AI_DISABLED=1`, `PLAYGROUND_NETWORK=off` and no real credentials:

| Gate | Result |
| --- | --- |
| `npm run typecheck` / `npm run lint` | 0 errors |
| `npx vitest run` | **795/795** (104 files), 0 failures |
| `npm run build` | exit 0; `/settings` shows **0.70.2** |
| `npm audit --audit-level=high` | 0 vulnerabilities (2026-12-19) |
| Playwright full suite — Chromium | **283 passed** (5.8 min), 0 failed |
| Playwright full suite — Firefox | **270 passed + 13 skipped** (6.4 min), 0 failed |
| Playwright full suite — WebKit | **270 passed + 13 skipped** (9.5 min), 0 failed |
| Axe `e2e/a11y.spec.ts` (per engine) | **70 passed** each: 68 full-page routes + onboarding and command-palette dialogs; critical and serious block; 0 violations |
| Axe `scripts/a11y-audit.mjs` | 64 routes: 0 critical, 0 serious, 0 rules |
| Axe `scripts/a11y-matrix.mjs` | 96 states: 0 errors, 0 violations |
| Focused Chromium regression (earlier Phase 4 pass) | **39 passed** (`product`, `matrix`, `matrix-regression`, `atlas`, `motion-fx`, `transitions`) |
| 200 SPA cycles homepage ↔ pages after GC | 402 contexts created / 402 lost after leaving; 0 warnings; nodes 1 731 constant, listeners 625 constant; heap plateau 15.80 MB (cycle 80) → 15.75 MB (cycle 200); no detached DOM; no WebGL/Three growth in heap snapshots |
| GPU scene | AMD RX 5600 XT, `ultra`, 552×618 canvas, 33.0 fps; identical to the old scene under the same harness |
| Software scene | SwiftShader, `low`, 366×409 canvas, 16.0 fps; old scene under the same harness: 397×444, 15.4 fps — no regression |
| Lighthouse desktop (median of 5) | performance **97**, TBT 128 ms, LCP 365 ms, CLS 0.0089, JS 214 KB (Phase 3: 99 / 94 ms / 365 ms / 0.0089 / 214 KB) |
| Lighthouse mobile (median of 5) | performance **99**, TBT 42 ms, LCP 1505 ms, CLS 0.0345, JS 214 KB (Phase 3 informational: 99 / 30 ms / 1505 ms / 0.0345 / 214 KB) |
| Focus visual review (Chromium) | Command-palette rows and `/brands` grid show a 2 px green focus outline; Escape/backdrop close and focus return verified; onboarding focus returns to the rail trigger |
| Cross-engine a11y fixes | WebKit focus return from the palette now falls back to `button.search-trigger` when a pointer click left focus on `body`; modal axe scans are scoped to `[role="dialog"]` (68 full-page route scans remain full-document) to avoid a Firefox headless SWGL crash with the modal open |

Details, snapshot analysis, SwiftShader A/B, Lighthouse runs, Vercel read-only review,
rollout plan for the two releases, smoke tests and rollback are in
`docs/RELEASE-0.70.2.md`. Real Groq/Upstash tests are prepared but not executed; plan in
`docs/PRODUCTION-TEST-PLAN.md`.

## 0.70.1 security release preparation (2026-12-18)

Measured on this machine against the local 0.70.1 production build on `127.0.0.1:3115` with
`AI_DISABLED=1` and `PLAYGROUND_NETWORK=off`; no push, deployment or real quota use was done.

| Gate | Result |
| --- | --- |
| `tsc --noEmit` / `eslint .` | 0 errors |
| `vitest run` | **795/795** (104 files), 0 failures |
| `npm run build` | exit 0 |
| Playwright Chromium | **222 passed** (3.9 min), 0 failed |
| Playwright Firefox | **209 passed + 13 skipped** (4.5 min), 0 failed |
| Playwright WebKit | **209 passed + 13 skipped** (7.4 min), 0 failed |

The 13 skips are the same declared browser capabilities as the 0.70.0 run. The security
changes were tested with a fake Upstash REST EVAL store and mocked provider `fetch`, so no
real Redis database or provider quota was consumed. The isolated suite covers unavailable
Redis, timeout (800 ms), invalid window/slot responses, refused token reservation, concurrency
across simulated instances, window rollover, 30 s recovery, slot release/expiry/TTL, the
route's `503` local fallback, production without Upstash, `/api/ai/health` shared limiting and
client `Authorization` ignore, and the PT/EN local fallback presentation in all three engines.
The homepage performance work is kept in a separate commit.

## 0.70.0 release preparation (2026-12-18)

Measured on this machine against the local 0.70.0 production build on `127.0.0.1:3115` with
`AI_DISABLED=1` and `PLAYGROUND_NETWORK=off`; no push, deployment or domain change was done.

| Gate | Result |
| --- | --- |
| `tsc --noEmit` / `eslint .` | 0 errors, 0 warnings |
| `vitest run` | **772/772** (103 files), 0 failures |
| `npm run build` | exit 0 |
| `npm audit --audit-level=high` (and `--omit=dev`) | 0 vulnerabilities |
| Playwright Chromium | **220 passed** (3.9 min), 0 failed |
| Playwright Firefox | **207 passed + 13 skipped** (4.6 min), 0 failed |
| Playwright WebKit | **207 passed + 13 skipped** (7.4 min), 0 failed |

The 13 skips are declared browser capabilities (View Transitions, WebM recording, WebGL
context-loss extension), not hidden failures. WebKit is Playwright's build, not real Safari.

- **Hydration (favourites):** the WebKit failure came from clicking before React attached its
  handlers; `waitForLoadState("networkidle")` returned too early under load. The test now waits
  for `html[data-hydrated="true"]`, the application's own signal set in `components/shell.tsx`.
  A WebKit repro confirmed the page hydrates and works, and the test passes on all three engines;
  no application hydration defect was found.
- **Saved data compatibility:** Vitest adds a 0.69.0 import without `gallery`/`mixers` and a
  0.69.0 `localStorage` state without a `gallery` field. Playwright seeds a real 0.69.0
  `ddx-saved-v1` (item, collection, note, tags) and a legacy `ddx-favorites` list before loading
  `/favorites`: both load with no page errors, the collection stays intact and the old key is
  kept while items migrate into `ddx-saved-v1`.
- **Reference image privacy:** code uses only `createObjectURL`, `Image`, canvas and
  `getImageData`. An E2E test uploads a real PNG and fails on any non-GET request or any request
  body containing the image bytes; result: no request sent.
- **Standalone export:** an E2E test composes a gallery item in the Mixer, downloads the HTML,
  checks it has no `<script>`, external `src`/`href`/`url()` or `@import`, then opens the file from
  disk with the browser context **offline** and verifies the stage and headline render.
- **Visual review:** 60 captures (4 pages × 3 themes × 5 widths 320–1920), 0 overflow, 0 theme
  mismatches, 0 empty demos; the 8 contact sheets in `docs/screenshots/release-049-themes/sheets/`
  and key UX captures were inspected. Raw per-theme PNGs, raw UX PNGs and Lighthouse HTML reports
  stay local (ignored); summaries and contact sheets are committed.
- **Axe and Lighthouse (same release cycle, local production build):** Axe 64 pages 0 violations,
  30 theme states 0 violations, 60 gallery experiences 0 violations; Lighthouse mobile 100 across
  5 pages, desktop 100 except home performance 94 (LCP 364 ms, TBT 187 ms).
- **i18n and links (same release cycle):** PT/EN coverage 100%; 2,356 sitemap URLs, 483 internal
  links and 168 deep links with 0 failures; 20 official sources: 17 reachable, 3 restricted.
- **Deployment preparation:** Vercel Production env names confirmed through the CLI without
  reading values; Preview has no environment variables. Current production deployment
  `dpl_8ZFGuZQMjRpKxtDDRBHpHhFqgQP5` (commit `33185f2`, 0.69.0) is the rollback target. Staged
  rollout and rollback: `docs/RELEASE-0.70.md` and `docs/HOSTING.md`.

Updated: 2026-12-15 (historical 0.69.0 evidence below). Results below were measured on this machine (Windows, Node 24.13.0,
npm 11.6.2) and on the protected Vercel preview. Nothing in this file is inferred from an
earlier release.

> **Atualização 2026-12-16 — IA ativa na beta pública:** o registo abaixo (2026-12-15) descreve
> o estado com `AI_DISABLED=1`. Em 2026-12-16 o assistente foi ativado em produção com a chave
> Groq numa variável secreta da Vercel e limites em camadas (Vercel Bot Protection + WAF +
> aplicação + conta Groq), mantendo o fallback determinístico. Gates locais medidos em
> 2026-12-16: `npx tsc --noEmit` 0, `npx eslint .` 0, `npx vitest run` **699/699**
> (93 ficheiros), `npm run build` exit 0; Playwright Chromium no build de produção local
> **204/204** (3,4 min); teste real local com 7/7 perguntas PT/EN, 429 com `retry-after`, 502 com
> fornecedor indisponível e contador Upstash validado em base temporária. Detalhes em
> [`AI-ASSISTANT.md`](AI-ASSISTANT.md). Em produção (2026-12-16, código `9d1dad3`):
> `GET /api/chat` com `configured:true`, `store:"shared"`, `globalPerDay:75`,
> `tokenBudgetPerMinute:6000` e `tokenBudgetPerDay:160000`; `/api/ai/health` com
> `configured:true` e `reachable:true`; respostas reais PT/EN 200 com `openai/gpt-oss-120b`;
> 3.º pedido com 429 da aplicação (`retry-after: 54`) e fallback determinístico; contadores
> confirmados na base Upstash (2 pedidos, 4772 tokens reservados; o 429 não incrementou);
> mobile 390 px sem overflow e badge visível; Bot Protection em `Challenge` e WAF de 8/60 s.
> Upstash for Redis ativo em Production pelo Marketplace da Vercel (`KV_REST_API_URL`/
> `KV_REST_API_TOKEN`).

## Experience audit after the first user feedback (2026-12-16)

`scripts/experience-audit.mjs` (`npm run audit:experience`) is an autonomous evaluation of two
feedback themes: rendered legibility/contrast and colour coherence. Run it against a production
server on loopback (`BASE_URL=http://127.0.0.1:3115 node scripts/experience-audit.mjs`) with
`AI_DISABLED=1` and `PLAYGROUND_NETWORK=off`; it writes `docs/visual-audit/experience.json` and
exits non-zero on any failure.

- **Contrast:** every visible text element on `/`, `/explore`, `/design`, `/library`, `/assistant`
  and `/settings` in `ink`, `paper` and `amoled` gets its effective foreground and background
  composited and checked against WCAG 2.2 AA (4.5 normal, 3.0 large). Result: 18/18 states,
  **3,903 text elements checked, 0 failures**; 969 elements over gradients or images are
  counted as unmeasured, not as passes. Before the fixes the audit found 5 failures (matrix
  swatch `opacity-40` at 9 px, the paper-theme terminal `$` on its dark preview, a `mono`
  palette chip on a light surface in paper, and 9 px text in a design preview) — all fixed at
  the source.
- **Colour coherence:** the script fails if the route light or the click veil reintroduces
  per-section hex hues or a `TONES` map. Result: **pass**. The click veil no longer paints
  `/design` copper/yellow; every route uses `var(--accent)`.
- **Assistant clarity** was verified by the focused Chromium spec `e2e/assistant.spec.ts`
  (4/4) against the same production build; the new copy and localized controls were not
  reviewed by a human or screen reader yet.
- Gates on the same build: TypeScript 0, ESLint 0, Vitest 699/699 (93 files), production build
  exit 0. The audit ran against the local production build only; production was not redeployed
  or re-tested in this pass.

## Visual review before publishing (2026-12-17)

Run against the local production build with `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off` on
`127.0.0.1:3115`; no commit, push or deployment was done in this pass.

- **Rendered-pixel contrast** (`artifacts/visual-review/pixel-contrast.mjs`, ignored by git):
  33 states across `ink`, `paper`, `amoled` and desktop/mobile on `/`, `/explore`, `/design`,
  `/library`, `/assistant`, `/effects`, `/lab/glass`. It captures a full-page frame with text
  visible and a matching frame with text hidden, then samples the real background pixels under
  the glyphs — covering gradients, canvas, images and Liquid Glass, not only flat colours.
  Result: **159 failures before → 0 failures after**; 33 states, 9,009 elements measured, 2,790
  over complex surfaces, 141 unmeasured (reported, not counted as passes).
- **Typography experiment:** 15 px vs 16 px captures for the assistant answer, the `/design`
  hero description and the home lead card are in `artifacts/visual-review/compare/text-15-vs-16-*.jpg`.
  Applied: assistant prose 15.5 px (suggestions/input 15 px, cards/sidebar 14 px); main hero and
  section descriptions 15–16 px.
- **Local identity and global green:** `.page-hero` uses per-route `--area-accent` tokens
  (design copper, effects cyan, catalogue lime, etc.) with darker paper overrides for the
  gradient, hairline and kicker; `.route-light`, `.route-veil` and primary actions remain
  Matrix green. Before/after side-by-side JPEGs are in `artifacts/visual-review/compare/`.
- **Assistant capabilities:** the sidebar now has an “O que faz” card beside “Limites” and
  “O que não faz”, with accurate statements about local catalogue search, optional AI provider,
  Workspace confirmation and the absence of command execution or arbitrary URLs. The scroll
  now lands at the start of the answer instead of the bottom. Checked in Chromium at 390/1280 px;
  not reviewed by a human or screen reader yet.
- **Animations, transitions and interactions** (`effects-check.mjs`, before/after JSON): home
  hover lift `translateY(-2px)` and border/shadow unchanged, keyboard focus ring `2px solid
  rgba(0, 255, 65, 0.9)`, click veil accent `#00ff41`, reduced-motion layer off with no veil,
  reduced-quality layer off, assistant composer focus glow, library hover lift, glass-lab slider
  16→26. Liquid Glass blur is now actually applied in Chromium after removing manual
  `-webkit-backdrop-filter` duplicates (computed `blur(22px) saturate(1.55)` on `.glass-panel`).
- **Performance** (`perf.mjs`, 3 runs per page/viewport): local before/after parity in payload
  (desktop home JS 396.9→396.8 kB, total 714→715 kB, requests 78→79; design/assistant within
  1 kB). Second after run: LCP desktop home 276 ms, design 212 ms, library 256 ms, assistant
  176 ms; mobile home 176 ms, design 156 ms, library 220 ms, assistant 132 ms. First after run
  had mobile library/assistant outliers (388/220 ms); re-run settled at 220/132 ms. Published
  production on the same Chromium/network: LCP 512–784 ms and home JS 593.5 kB / total 902 kB;
  the difference is host/network plus production-only scripts, not the local change.
- **Gates on the final build:** TypeScript 0, ESLint 0, Vitest 699/699 (93 files), production
  build exit 0, `audit:experience` 18/18 states with 3,903 checked / 0 failures / 969
  unmeasured / coherence pass, pixel audit 0 failures, filter-facet E2E fixed and passing.
- **Playwright Chromium full suite:** 204/204 passed (3.7 min, exit 0) on the final build,
  including `filter-facet.spec.ts` after the `preventScroll` fix; log in
  `artifacts/visual-review/playwright-after.log`.

## Production deployment validation (2026-12-17, commit `e5a4758`)

Deployed from `main` (`e5a4758`) to `https://devdocx-web.vercel.app`; Vercel reported
Production Ready in 53 s. `/settings` served version `0.69.0`, commit `e5a4758`, built
2026-12-17 14:45 UTC. No new services, environment variables, paid plans or firewall rules
were added; the temporary env file used only to read Upstash counters was deleted.

| Check | Result |
| --- | --- |
| Visual production review | 48 states: `ink`/`paper`/`amoled` × desktop 1440×900 / mobile 390×844 × `/`, `/explore`, `/design`, `/library`, `/assistant`, `/effects`, `/lab/glass`, `/settings`. All **200**, overflow **0**, console errors **0**, bad responses **0**, failed resources **0**; screenshots in `artifacts/visual-review/production/` (ignored by git). Local accents stayed per area (design copper `#f0c36a`, effects cyan `#67e8f9`, catalogue lime `#c8f56a`; paper `#7a4a00`, `#075e70`, `#3f6212`) with global Matrix green `#00ff41` (`#056a2c` in paper). Glass blur computed `blur(12px) saturate(1.4)` in production. |
| Browser smoke | 9/9: home/theme switch persists (ink→paper), search + favorites, combined filter URL, price facet scroll 600→600→600 with Escape, guides/prompts/trails, mobile bottom nav → tutorials, assistant capability cards + status badge, assistant mobile without overflow. 0 page errors, 0 failed requests. Next.js RSC prefetch aborts (53) are cancelled link prefetches, not failed resources. |
| Playwright against production | **25/25**: `product.spec.ts` 13, `filter-facet.spec.ts` 1, `assistant-link.spec.ts` 3, `library.spec.ts` 8 (Chromium, 33.3 s + 13.4 s). |
| Lighthouse 13.8 mobile | `/` **99** (LCP 1.465 s, TBT 77 ms, CLS 0.0007, 641 KiB); `/assistant` **100** (LCP 1.243 s, TBT 52 ms, 437 KiB); `/design` **100** (LCP 1.273 s, TBT 46 ms, 430 KiB); `/explore` **100** (LCP 1.336 s, TBT 63 ms, 451 KiB); `/library` **96** (LCP 2.018 s, TBT 148 ms, 731 KiB). Accessibility, best practices and SEO **100** on all. |
| Lighthouse 13.8 desktop | `/assistant` **100** (LCP 0.455 s, TBT 0 ms, 445 KiB); `/` **68** (LCP 0.428 s, TBT 1,026 ms, 717 KiB) — headless SwiftShader WebGL cost, matching the previously documented 0.69 desktop finding (69 / TBT 1.0 s); accessibility/best practices/SEO 100. |
| Lighthouse console/network | 0 console errors and 0 bad requests in all 7 final runs. A first desktop `/` run with `--disable-gpu` logged Three.js WebGL context-creation errors from the Lighthouse flag itself; the rerun without that flag (using SwiftShader) had 0 errors. |
| Axe production | 60 pages, **0 violations** (0 critical/serious); `color-contrast` checks on gradients/images remain `incomplete` in Axe and were covered by the 33-state pixel audit locally (0 failures). Report: `docs/visual-audit/a11y.json`. |
| AI and shared counters | `GET /api/chat` → 200 `openai/gpt-oss-120b`, `store:"shared"`; `/api/ai/health` reachable/served; PT and EN answers 200 without key leaks; third request 429 (`retry-after: 58`). Upstash before/after: day requests 0→2, per-IP 10m/day 0→2, minute 0→2, tokens 0→4,347, `inflight=0`; rejected request increments none. Details in `AI-ASSISTANT.md`. |
| Deterministic recommendations | `/api/recommend` twice → identical (VS Code, Lapce, VSCodium, Zed); `/api/architect` twice → identical website plan. |
| Production summary | `docs/visual-audit/production-2026-12-17.json`; full Lighthouse/Playwright/capture evidence in `artifacts/visual-review/production/` (ignored). |

Not verified in production: real Safari/Firefox/WebKit, physical mobile/GPU and screen reader review; the production suite was Chromium only. The full 204-test local suite remains the broader regression gate.

## Public-edition gates

Run in the clean public export with `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off`:

| Gate | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | **pass**, 0 errors |
| Lint | `npx eslint .` | **pass**, 0 errors / 0 warnings |
| Unit/integration | `npx vitest run` | **680 passed**, 91 files, 0 failed |
| Production build | `npm run build` | **exit 0** |
| Dependency audit | `npm audit --audit-level=high` | **0 vulnerabilities** |
| Runtime policy | `POST /api/chat` | **503** `{"error":"disabled",...}` |
| Runtime policy | `POST /api/playground` | **503** `{"error":"network-disabled"}` |
| Runtime policy | `GET /api/ai/health` | **200** `configured:false`, `mode:"local"` |
| Routes | `/`, `/library`, `/assistant`, `/mixer`, `/brands`, `/open-source`, `/library/coverage`, `/workspace`, `/systems`, `/manifest.webmanifest`, `/sw.js`, `/api/palette?q=react` | **200** |
| Security headers | production server response | CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, Referrer-Policy, Permissions-Policy, COOP/CORP present |

The brand registry suites were restored with the 445 licensed local SVG marks (SVG Logos,
Simple Icons, Devicon and React Bits; licence texts in `licenses/brands/`). The preview
suites test the public policy that third-party website captures are not shipped. No
assertions were skipped or weakened to hide a failure.

### Playwright (public edition)

Playwright is run with `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3102` against the public build,
with the web server environment setting `AI_DISABLED=1`, `PLAYGROUND_NETWORK=off` and empty
provider keys. The API Hub test was updated to assert the real public policy: no request is
sent before pressing the send button, one request is sent on press, and the page reports
`network-disabled` instead of a live HTTP response.

- **Chromium:** **202/202 passed** (3.7 min), 0 failures, on the public build at
  `http://127.0.0.1:3102` with the 445 restored brand marks and the preview policy. The API
  Hub policy test passed within that run (and a focused rerun of `e2e/apis.spec.ts` passed
  **3/3**).
- **Firefox / WebKit:** the public asset policy changes cover brand marks, excluded captures,
  pending states and test expectations; the three-engine matrix below was executed on the
  0.69.0 development build, not re-run on the public copy.

### Protected Vercel preview (2026-12-15)

Project `devdocx` in `caiocesarpudim5-9667s-projects` (Vercel Hobby): framework Next.js,
Node 24.x, install `npm ci`, build `npm run build`. Environment variables:
`AI_DISABLED=1`, `PLAYGROUND_NETWORK=off`, `VERCEL_PREVIEW_FEEDBACK_ENABLED=0`; no
`GROQ_API_KEY` and no other secret. Vercel Authentication is set to **All Deployments**:
anonymous requests to both the preview URL and the (auto-created) production URL return
**302** to `vercel.com/sso-api`. The production deployment was created automatically by
Vercel for the project's first deployment and is protected; it was not made public. Access
for the checks below used a temporary automation bypass secret that is not stored in this
repository, in the docs or in logs.

| Check | Result |
| --- | --- |
| Build on Vercel | `npm ci` added 433 packages, 0 vulnerabilities; `next build` compiled and generated 2,522 static pages; deployment Ready (about 2 min first build, 53 s preview) |
| Routes | `/`, `/library`, `/assistant`, `/mixer`, `/brands`, `/open-source`, `/library/coverage`, `/workspace`, `/systems`, `/resources/react`, `/brands/react.svg`, `/manifest.webmanifest`, `/sw.js`, `/api/palette?q=react`, `/settings` → **200** |
| Fonts and images | WOFF2 preload → **200** `font/woff2`; `/posters/showcase-effect-aurora.webp` → **200** `image/webp`; `/brands/react.svg` → **200**; `/icons/icon-192.png` and `/icons/icon-512.png` → **200** |
| PWA | manifest served with icons, `start_url: /`, `display: standalone`; service worker served |
| i18n | `ddx-locale=en` cookie serves `<html lang="en">` and the English title/copy |
| Runtime policy | `/api/chat` → **503** `disabled`; `/api/playground` (valid allow-listed endpoint) → **503** `network-disabled`; `/api/ai/health` → `configured:false` |
| Security headers | CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, Referrer-Policy, Permissions-Policy, COOP/CORP present on the deployment |
| Playwright Chromium on preview | **193/202 passed** in 10.6 min; the 9 failures were English-locale tests that set their cookie on hardcoded domain `127.0.0.1`, not a product failure |
| English-locale rerun on preview | The affected scenarios were re-run with the preview host as the cookie domain: **11/11 passed** (i18n 8, security lab 1, component studios 2) |
| Final preview commit | `6bb9441`; Settings shows `Versão 0.69.0`, `Commit 6bb9441`, generated 2026-12-15 17:22 UTC; build log `[build-info] 0.69.0 · 6bb9441` |
| Lighthouse mobile on final preview | median `/` **95** (LCP 1.42 s, TBT 223 ms, CLS 0.000, 640 KiB), `/library` **96** (LCP 2.07 s, TBT 103 ms, 729 KiB), `/mixer` **100** (LCP 1.26 s, TBT 15 ms, 433 KiB), `/assistant` **98** (LCP 1.27 s, TBT 167 ms, 434 KiB); accessibility **100** on all four; Best Practices **96** |
| Preview-only Lighthouse notes | SEO 54–58 is caused by Vercel's preview `X-Robots-Tag: noindex` and the protected `robots.txt`; Best Practices 96 is caused by one console error (`The script resource is behind a redirect, which is disallowed`) that does not appear in the local build runs. `VERCEL_PREVIEW_FEEDBACK_ENABLED=0` removed the earlier blocked `vercel.live` CSP error; the CSP was not relaxed |
| Logs | `vercel inspect --logs` reviewed: build warnings only (Node engines range notice, npm deprecations, esbuild postinstall notice), build and deployment completed; `vercel logs` returned 0 runtime entries in the CLI window and Hobby retention rejected a 2-hour range, so no runtime log history is available to cite |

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
  trails and progress, i18n, brand registry/licence policy and pending previews.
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
- Public policy confirmed live on the local public build and on the Vercel preview:
  `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off` return 503 on the generation and network
  routes with no outbound call.
- `npm audit --audit-level=high`: 0 vulnerabilities in the lockfile.

## What was not verified

- A public production deployment and custom domain were not part of the 2026-12-15 validation;
  the public beta is live at https://devdocx-web.vercel.app.
- Vercel Hobby eligibility for a competition with monetary prizes: not confirmed by Vercel.
- Real Safari, Edge, iOS, physical phone, physical GPU and screen-reader review.
- A strict CSP without `'unsafe-inline'`.
- A distributed/global AI rate limiter was not verified in the 0.69.0 public preview (AI was
  disabled there); the 2026-12-16 beta activation added layered controls documented in
  [`AI-ASSISTANT.md`](AI-ASSISTANT.md).
- Independent security audit, penetration test or load test.
- Runtime log history on Hobby (the CLI returned no entries and retention rejected a 2-hour
  window); build logs were reviewed instead.
- Link availability beyond HTTP reachability, or licence facts beyond cited sources.

## Reproduce

```bash
npm ci
npm run typecheck && npm run lint && npm test && npm run build
npm audit --audit-level=high
AI_DISABLED=1 PLAYGROUND_NETWORK=off npx next start --hostname 127.0.0.1 --port 3000
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 npx playwright test --project=chromium --workers=1
```
