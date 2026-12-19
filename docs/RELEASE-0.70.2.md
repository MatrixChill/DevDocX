# Release 0.70.2 — homepage performance and production readiness (prepared 2026-12-19)

Status: **committed locally on `main` on top of `92dcfda`; not pushed and not deployed.**
Production is unchanged. The security release stays in commit `1898305` (0.70.1); homepage
performance is commit `92dcfda`; the release commit on top of it adds the Phase 4 memory,
adaptive-rendering, accessibility and validation work and bumps the version to `0.70.2`.
This document is the rollout, smoke-test and rollback plan for both releases. Nothing
below was executed: push, deployment, promotion and rollback need explicit authorization.

## Two separate releases

| Release | Commit/content | Version | Purpose |
| --- | --- | --- | --- |
| 0.70.1 | `1898305` only | `0.70.1` | Fail-closed shared AI limiter, atomic windows, protected health, auth clarification |
| 0.70.2 | `92dcfda` + release commit on top | `0.70.2` | Homepage load performance, WebGL context cleanup, software-renderer budget, accessibility gate and dialog fixes |

Independence check on 2026-12-19:

- `1898305` is the direct ancestor of `92dcfda` (`git merge-base --is-ancestor` = 0).
- `1898305` changes the AI security surface (`app/api/chat/route.ts`,
  `app/api/ai/health/route.ts`, `lib/rate-limit.ts`) and does not touch the homepage scene
  or loading code.
- `92dcfda` changes homepage loading, the command palette, the scene, particle word and
  related docs/tests. It touches **no** `app/api/*`, `lib/rate-limit.ts` or `lib/ai/*` path.
- The 0.70.2 release commit keeps the same separation: no security-route code changes, only
  the scene lifecycle/budget, dialog focus, `/brands` focus, accessibility gate, version and
  docs.

## Validation evidence (local production build, 2026-12-19)

Measured against the local production build on `127.0.0.1:3115` with `AI_DISABLED=1`,
`PLAYGROUND_NETWORK=off` and no Groq or Upstash credentials:

| Gate | Result |
| --- | --- |
| `npm run typecheck` | 0 errors |
| `npm run lint` | 0 errors, 0 warnings |
| `npx vitest run` | **795/795** (104 files), 0 failures |
| `npm run build` | exit 0 |
| `/settings` on local production build | shows version **0.70.2** |
| `npm audit --audit-level=high` | 0 vulnerabilities |
| Tracked-secret scan | No key-shaped values; only empty `.env.example` and the self-signed test fixture |
| Playwright full suite — Chromium | **283 passed** (5.8 min), 0 failed |
| Playwright full suite — Firefox | **270 passed + 13 skipped** (6.4 min), 0 failed |
| Playwright full suite — WebKit | **270 passed + 13 skipped** (9.5 min), 0 failed |
| Axe `e2e/a11y.spec.ts` (in every engine) | 70 tests per engine: 68 full-page route scans + onboarding and command-palette dialogs; critical and serious block; 0 violations |
| Axe `scripts/a11y-audit.mjs` | 64 routes: 0 critical, 0 serious, 0 rules |
| Axe `scripts/a11y-matrix.mjs` | 96 states (PT/EN × ink/paper × desktop/mobile): 0 errors, 0 violations |
| 200 SPA cycles homepage ↔ `/explore` / `/library` after GC | WebGL contexts 402 created / 401 lost while on homepage; 402/402 lost and 0 canvases after leaving; **0 warnings**; nodes 1 731 constant; listeners 625 constant; heap 15.80 MB (cycle 80) → 15.75 MB (cycle 200) |
| Heap snapshots (cycle 20 vs cycle 200) | 33.4 MB each; **no detached DOM nodes**; no WebGL/Three/canvas/texture/material/geometry growth in the diff |
| Hardware GPU scene | AMD Radeon RX 5600 XT, `ultra`, canvas 552×618, 264 frames / 8 s = **33.0 fps** (same as before) |
| Software scene (SwiftShader) | `low`, canvas 366×409, 128 frames / 8 s = **16.0 fps**; old scene under the same harness: 397×444, 123 frames / 8 s = 15.4 fps |
| Lighthouse desktop, median of 5 | performance **97**, TBT **128 ms**, LCP **365 ms**, CLS **0.0089**, JavaScript **214 KB** |
| Lighthouse mobile, median of 5 | performance **99**, TBT **42 ms**, LCP **1505 ms**, CLS **0.0345**, JavaScript **214 KB** |

### Memory: 200 cycles after garbage collection

Each checkpoint runs `HeapProfiler.collectGarbage` twice and reads CDP heap/DOM counters.
Cycles alternate `/explore` and `/library`; each cycle visits the other page and returns home.

| Cycle | Heap used (MB) | Nodes | Listeners | Documents | GL contexts created / lost | Warnings |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 (cold) | 8.463 | 1 755 | 573 | 5 | 2 / 1 | 0 |
| 20 | 15.119 | 1 731 | 625 | 6 | 42 / 41 | 0 |
| 50 | 15.380 | 1 731 | 625 | 6 | 102 / 101 | 0 |
| 80 | 15.798 | 1 731 | 625 | 6 | 162 / 161 | 0 |
| 110 | 15.932 | 1 731 | 625 | 6 | 222 / 221 | 0 |
| 140 | 15.612 | 1 731 | 625 | 6 | 282 / 281 | 0 |
| 170 | 15.506 | 1 731 | 625 | 6 | 342 / 341 | 0 |
| 200 | 15.751 | 1 731 | 625 | 6 | 402 / 401 | 0 |
| 200, left homepage | 14.377 | 2 334 | 847 | 12 | 402 / 402 | 0 |

The heap plateaus after warm-up (15.80 MB at cycle 80, 15.75 MB at cycle 200); it is not
linear growth. Per cycle the software path creates two temporary contexts (initial renderer
plus the replacement without MSAA); every replaced or unmounted context is lost, and the
last context is lost when leaving the homepage. The one active context while on the
homepage is expected.

Snapshot diff (`cycle020` → `cycle200`, both 33.4 MB):

- **Detached DOM:** none.
- **App objects (WebGL, Three, canvas, texture, material, geometry, renderer, scene,
  mesh, shader):** no growth in the snapshot diff.
- **Largest size deltas:** Chromium inspector network resource cache
  (`blink::NetworkResourcesData::ResourceData`, +0.96 MB, retained through
  `DevToolsSession`/`InspectorNetworkAgent` — a CDP test-harness cache, not application
  JS), V8 compiled code (`InstructionStream` +0.78 MB and related code metadata for route
  chunks compiled after visiting `/explore` and `/library`), and V8 internal script-list
  structures. These are legitimate caches or harness retention; no proven application leak
  was found, so no memory code was changed.

The earlier 50-cycle measurement showed ~26 KB/cycle after warm-up; over 200 cycles the
heap levels off instead of growing, and DOM/listener counts are flat.

### SwiftShader FPS investigation

Same measurement harness (8 s sample after 1.5 s settle, WebGL2 `clear` frames grouped by
more than 8 ms, `requestAnimationFrame` probe) on the old `HEAD` scene and on the release
scene:

| Scene | Profile | Canvas | Rendered frames / 8 s | FPS | Render interval p50 | rAF callbacks / 8 s |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Old (`92dcfda`) | `ultra` (asset profile) | 397×444 | 123 | 15.4 | 64.5 ms | 369 |
| Release | `low` (software budget) | 366×409 | 128 | 16.0 | 61.3 ms | 390 |
| Old hardware | `ultra` | 552×618 | 264 | 33.0 | 30.3 ms | 3 963 |
| Release hardware | `ultra` | 552×618 | 264 | 33.0 | 30.3 ms | 3 960 |

Finding: this is **not a regression against the old scene under the same conditions** — the
release scene renders slightly more frames (16.0 vs 15.4 fps) and the hardware result is
identical. The earlier "17–18 fps" reference was measured under a different harness and did
not reproduce here. The 13 skipped Playwright tests per non-Chromium engine are the
declared browser capabilities (View Transitions, WebM recording and WebGL context-loss),
not failures.

The 24 fps experiment (`maxFps` clamped to 24) was removed: the render interval was already
above its 41.7 ms budget, and removing the clamp did not increase FPS. Stepwise dynamic
resolution was also removed after measurement: it shrank the canvas from 366×409 to
286×321 without an FPS gain. The remaining software path uses the existing `low` profile
(maxFps 30, smaller pixel and particle budget) and no MSAA; the hardware path keeps its
previous resolution, density, antialiasing and frame rate. No further graphics-quality
change was made without evidence.

### Lighthouse 0.70.2 vs Phase 3

Five runs each, production build on `127.0.0.1:3115`, Lighthouse 13.8.0, same command and
desktop preset as Phase 3. Mobile uses the default mobile preset. Phase 3 mobile numbers
were informational (3 runs, not a before/after baseline).

| Mode / metric (median of 5) | Phase 3 | 0.70.2 |
| --- | ---: | ---: |
| Desktop performance | 99 | 97 (runs 97, 97, 98, 97, 99) |
| Desktop TBT | 94 ms | 128 ms |
| Desktop LCP | 365 ms | 365 ms |
| Desktop CLS | 0.0089 | 0.0089 |
| Desktop JavaScript | 214 KB | 214 KB |
| Mobile performance | 99 | 99 (all 5 runs) |
| Mobile TBT | 30 ms | 42 ms |
| Mobile LCP | 1505 ms | 1505 ms |
| Mobile CLS | 0.0345 | 0.0345 |
| Mobile JavaScript | 214 KB | 214 KB |

Desktop median is 2 points lower and TBT 34 ms higher than the Phase 3 run, with identical
LCP, CLS and JavaScript bytes. Against the 0.70.0 baseline (70 / 893 ms TBT) it remains a
large improvement, and all runs score 97–99. This is recorded as run-to-run variance, not a
significant regression; no further performance work was added.

### Accessibility visual review

Inspected screenshots from the production build (Chromium, 1350×940):

- **Command palette:** the search input receives focus on open (caret visible; the input
  itself keeps `outline-none`). Tabbing to a result shows a clear 2 px green outline
  (`rgb(0, 255, 65)`). 15 Tab/Shift+Tab presses stayed inside the dialog. Escape closes it,
  the backdrop button closes it, and focus returns to `.search-trigger`.
- **Onboarding:** focus starts inside the dialog; 15 Tab/Shift+Tab presses stayed inside;
  Escape closes it and returns focus to the `.rail-link` that opened it. The close X,
  “Agora não” and “Continuar” are visible.
- **`/brands` stored marks:** focusing the scrollable grid shows a 2 px green outline with
  2 px offset around the region; PageDown moved `scrollTop` from 0 to 455.
- Dialogs are modal by design, but both offer Escape, explicit close/skip controls and
  backdrop close (palette/onboarding), so they do not hold the user.
- Cross-engine findings fixed during the final validation: WebKit does not focus a button
  clicked with a pointer, so the command-palette close effect now falls back to
  `button.search-trigger` when the previous focus is `body`; the WebKit focus-return test
  passes. In Firefox headless, a whole-document axe run while a backdrop-filter modal is
  open crashes the SWGL renderer (`Page crashed`), so the two modal scans now include only
  `[role="dialog"]`; all 68 route scans still scan the full document, and critical/serious
  violations still block the run in every engine.

## Vercel read-only review (2026-12-19; no values read or changed)

- Project `devdocx` (`prj_4cpjL3CUdzX3h5EkIvgAnS2uAkrC`), Next.js preset, Node 24.x, root `.`,
  install `npm ci`, build `npm run build`, Git repository `MatrixChill/DevDocX`, production
  branch `main`, sandbox region `iad1`.
- Latest Production deployment: `dpl_267DSQYs9o2Zuu5pfsY1f8W7X2Ux`, Ready, created
  2026-12-18 11:12:37 UTC, aliases `devdocx-web.vercel.app`, `devdocx-lilac.vercel.app` and
  `devdocx-git-main-...`. It predates commits `1898305` (13:19 UTC) and `92dcfda`
  (14:18 UTC), so it does **not** contain the 0.70.1 security fixes.
- Firewall: Enabled; Mitigations Active; Attack Mode Off; IP Blocks 0; 1 active custom rule
  `Chat API IP rate limit` → Rate Limit 8/60 s, Enabled; Bypass unavailable on this plan.
  Managed rules: Bot Protection **Challenge**, BotID **Basic**, OWASP Core Ruleset **Off**,
  Traffic Sources **Off**. (`firewall status` reports AI Bots Allow while
  `managed-rulesets list` reports AI Bots Off; recorded as a CLI inconsistency, not relied
  on.) The public edge has Bot Protection and the 8/60 s per-IP chat rule, not a full WAF.
- Deployment Protection: Vercel Authentication **Off**, Password Protection **Off**,
  `gitForkProtection` true. Preview deployments are therefore not protected by Vercel
  Authentication/Password. Preview has no provider or Redis variables, so this is a
  residual exposure of non-secret preview content. Enabling preview protection is a
  dashboard change and needs authorization.
- Environment variable names only (values never printed; CLI output was masked and the
  temporary link directory with its `.env.local` was deleted):
  - Production: `AI_DISABLED`, `AI_MAX_TOKENS`, `GROQ_API_KEY` (Secret),
    `PLAYGROUND_NETWORK`, `TRUST_PROXY`, `VERCEL_PREVIEW_FEEDBACK_ENABLED`,
    `KV_REST_API_URL`, `KV_REST_API_TOKEN`, `KV_REST_API_READ_ONLY_TOKEN`, `KV_URL`,
    `REDIS_URL`.
  - Development: `AI_DISABLED`, `PLAYGROUND_NETWORK`, `VERCEL_PREVIEW_FEEDBACK_ENABLED`.
  - Preview: none.
  - Extra Upstash-linked names (`KV_REST_API_READ_ONLY_TOKEN`, `KV_URL`, `REDIS_URL`) are
    present in Production in addition to the documented pair; their values were not read.
- CSP reviewed in `next.config.ts` and `docs/SECURITY-DEPLOYMENT.md`: production-only policy
  with `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri
  'self'`, `form-action 'self'`, `connect-src 'self'`. Residual risk: `script-src 'self'
  'unsafe-inline'` and `style-src 'self' 'unsafe-inline'` mean an injected inline script
  would execute. Mitigations are no `dangerouslySetInnerHTML` with user data, Markdown
  rejecting raw HTML and local SVG sanitisation; a nonce/hash policy needs a rendering
  change (dynamic rendering) and is not part of this release. This residual risk stays
  documented, not hidden.

### Quotas and cost of the real Groq/Upstash tests

- **Groq Free plan** (published limits checked 2026-12-19 for `openai/gpt-oss-120b`):
  10 requests/min, 100 requests/day, 8,000 tokens/min, 200,000 tokens/day; free plan does
  not require a card. The controlled plan uses at most **5 accepted chat requests** and
  **1 health request** (health does not consume chat tokens), below the daily request and
  token allowances; output is capped by `AI_MAX_TOKENS=600`. Expected cost: **$0**.
- **Upstash Redis Free** (official pricing checked 2026-12-19): **$0/month**, 250 MB data,
  500,000 commands/month, 10 GB bandwidth, 10,000 commands/s, no card required. Adding a
  payment method upgrades free databases to paid; no card is added for this plan. The test
  sequence uses only a few dozen commands at most, far below the free allowance. Expected
  cost: **$0**.
- No production load test will run: one controlled client, maximum 5 accepted chat
  requests, no traffic generation against the public API. Any deployment build stays in
  the existing Hobby project; no paid plan or add-on is requested.

The exact credential-using plan is in `docs/PRODUCTION-TEST-PLAN.md` and was **not
executed**. Before any real credential is used: (1) explicit authorization for the target
unique production URL/deployment; (2) read variable names only; (3) read-only Upstash
baseline; (4) `GET /api/chat` config check and one `GET /api/ai/health`; (5) one PT and one
EN chat request; (6) boundary request that must return 429 without consuming quota;
(7) concurrency only if separately authorized; (8) confirm headers and absence of secrets;
(9) report counters and stop on any abort condition (secret leakage, unexpected 5xx,
wrong counter increment, exceeded budget of 5 chat/1 health).

## Preconditions before any deployment (after authorization)

1. Confirm the target Production deployment and commit in the Vercel dashboard/CLI. The
   current Production deployment `dpl_267DSQYs9o2Zuu5pfsY1f8W7X2Ux` predates 0.70.1 and
   0.70.2 and is **not** a safe routine rollback target for either security-carrying release.
2. Confirm Production variable names only (never print values); Preview must stay without
   provider or Redis secrets. The read-only review confirmed that split.
3. Keep `AI_DISABLED=1` as the emergency switch. No paid plans, cards or new services.

## Release 0.70.1 — security commit only

1. After authorization, build/deploy only `1898305` from a clean worktree, for example:
   ```bash
   git worktree add ../DevDocX-0.70.1 1898305
   cd ../DevDocX-0.70.1
   npx vercel deploy --prod --skip-domain --yes
   ```
   Record the unique URL and deployment ID. Do not include `92dcfda` or the 0.70.2 commit.
   If pushing instead, push only `git push origin 1898305:refs/heads/release/0.70.1` and
   use the Vercel deployment for that commit; pushing `main` with the Git integration
   triggers an automatic Production deployment, so choose one publication path.
2. Smoke tests on the unique Production URL (before promotion):
   - `/settings` shows `0.70.1` and commit `1898305` with a fresh build time.
   - `GET /api/chat` returns 200 with `configured:true`, `store:"shared"` and the expected
     limits (4/10 min, 12/day per IP; 2/min, 75/day global; 6 000 tokens/min, 160 000/day).
   - `GET /api/ai/health` returns 200 with `reachable:true` and
     `configuredModelServed:true`.
   - `POST /api/playground` with an allow-listed endpoint returns 503 `network-disabled`.
   - Response headers include CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options:
     nosniff`, Referrer-Policy, Permissions-Policy, COOP and CORP.
   - One PT and one EN assistant question pass only if real-provider quota is authorized
     (otherwise use deterministic fallback checks and leave live answers to the controlled
     plan).
   - Browser smoke: `/`, `/assistant`, `/library`, `/explore`, `/settings`; no console
     errors; no key or Upstash token in responses or browser bundles.
3. Promote the validated deployment: `npx vercel promote <recorded-0.70.1-deployment-url>`.
   Repeat a short smoke on `https://devdocx-web.vercel.app`.

## Release 0.70.2 — performance, memory and accessibility

1. The local release commit is on top of `92dcfda` (version 0.70.2, changelog, docs and
   fixes). After authorization, deploy that clean commit with:
   ```bash
   npx vercel deploy --prod --skip-domain --yes
   ```
   Record the unique URL and deployment ID. Do not promote yet.
2. Smoke tests on the unique Production URL:
   - `/settings` shows `0.70.2` and the release commit/build time.
   - `/` loads without console errors; on desktop with a hardware GPU the scene becomes
     `data-scene="interactive"`; under `prefers-reduced-motion: reduce` it stays on the
     poster with 0 canvases.
   - Navigate homepage ↔ `/explore` and `/library` at least 10 times: no “Too many active
     WebGL contexts” warning, 0 canvases after leaving the homepage, no console errors.
   - Keyboard smoke: Tab through header/rail; open command palette with Ctrl/Cmd+K, Tab
     stays inside, Escape closes and returns focus to the search trigger; open onboarding
     from the rail, Tab stays inside, Escape closes; `/brands` stored-marks grid receives
     focus and scrolls with the keyboard.
   - Axe spot check on `/`, `/nexus`, `/effects`, `/brands`, `/assistant` with no critical
     or serious violations.
   - `/manifest.webmanifest`, `/sw.js`, `/api/palette?q=react` return 200; generated assets
     load; security headers remain present.
   - Existing AI checks stay unchanged: `GET /api/chat` reports `store:"shared"` and health
     reports `reachable:true`.
3. Promote the validated deployment: `npx vercel promote <recorded-0.70.2-deployment-url>`,
   then repeat a short smoke on the public alias.

## Rollback rules (protect the 0.70.1 fixes)

- **0.70.2 → 0.70.1:** point the alias back to the **validated 0.70.1 deployment recorded
  in step 1** (`npx vercel rollback <recorded-0.70.1-deployment-id>` or promote that
  deployment). The 0.70.1 security fixes remain in place. Local user data is unchanged: no
  storage-key or schema migration was added.
- **Never use `dpl_267DSQYs9o2Zuu5pfsY1f8W7X2Ux` (pre-0.70.1, 0.70.0) as a routine rollback
  from 0.70.1 or 0.70.2.** It predates `1898305` and would reintroduce the vulnerabilities
  fixed in 0.70.1 (fail-open shared limiter, non-atomic windows/fallback reservations and
  unprotected health). If 0.70.1 itself fails after promotion, the safe order is:
  1. set `AI_DISABLED=1` (needs authorization) to stop provider calls while keeping the
     deterministic local assistant; optionally block `/api/chat` at the edge (needs
     authorization);
  2. fix forward with a hotfix commit and repeat the 0.70.1 smoke tests;
  3. roll back to the pre-0.70.1 deployment only as a last resort with explicit acceptance
     of the reintroduced risk, keeping `AI_DISABLED=1` until a fixed release is promoted.
  Do not rewrite history during a rollback.

## Operations that still need explicit authorization

- Push of `1898305`, `92dcfda` and the 0.70.2 release commit to the remote.
- Vercel Production deploy, alias promotion and any rollback action.
- Controlled real Groq/Upstash tests (plan and quota request in
  `docs/PRODUCTION-TEST-PLAN.md`).
- Any change to Vercel Firewall (for example enabling OWASP), environment variables,
  Deployment Protection for previews, or the project's Git auto-deploy settings.
