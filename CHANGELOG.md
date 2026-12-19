# Changelog

All notable changes to DevDocX are recorded here. The project follows semantic versioning
for the application (`0.x` until a stable `1.0`).

## 0.70.2 — 2026-12-19

### Homepage performance

- **Lighter initial load:** onboarding, command palette and page help load on demand;
  homepage personalization receives compact server-localised data; library previews mount
  their demo engine only near the viewport.
- **Scene:** Three.js uses named imports and compiles shaders asynchronously before the first
  frame; adaptive quality, software-renderer fallback, visibility/FPS limits and the
  reduced-motion poster remain.
- **Particle word:** small CPU-backed mask and a single pixel buffer replace the large GPU
  readback and per-particle draw calls; the effect stays, the first-load stall goes.
- **Lighthouse desktop (median of 5):** performance 70 → 99, TBT 893 → 94 ms, JavaScript
  415 → 214 KB, longest task 547 → 195 ms; LCP 364 → 365 ms, CLS 0.0063 → 0.0089.
  Details in `docs/PERFORMANCE-HOMEPAGE.md`. Separate from the security commit for 0.70.1.

### Memory and adaptive graphics

- **WebGL lifecycle:** the homepage Three.js scene now calls `forceContextLoss()` after
  disposing the renderer, so old contexts, canvases and listeners are released on unmount.
- **Software renderer budget:** software rasterisation uses the existing low profile with a
  smaller backing resolution, fewer particles and no MSAA. Hardware rendering keeps its
  previous resolution, density and antialiasing.

### Accessibility

- **Blocking axe gate:** Playwright now scans 68 routes and fails on critical and serious
  violations; onboarding and command-palette dialogs are scanned with focus-trap checks.
- **Dialog focus:** the command palette traps Tab inside the dialog and returns focus to the
  trigger on close. The stored-marks grid on `/brands` is keyboard focusable.

## 0.70.1 — 2026-12-18

### Security

- **Shared AI limiter fails closed:** when Upstash is configured and fails, times out,
  returns an invalid response, or returns a denied reservation, the assistant returns `503`
  with `mode:"local"` and `fallback:"local"` and does not call Groq. Process-memory fallback
  per instance is removed when a shared store is configured. In Vercel Production a missing
  shared store blocks generation.
- **Atomic window checks:** the Lua script reports `ok` per window and increments every
  window only when all pass; a rejected token reservation no longer reports the request as
  allowed or consumes request/quota counters.
- **Model fallback reservations:** each fallback model attempt now reserves the request and
  token windows again before the provider call. A provider request never happens without
  its own valid reservation, even after a retired-model 404/400.
- **Protected health check:** `GET /api/ai/health` now uses the shared per-client limiter
  (10 requests/minute) and fails closed with `503` when the shared store is required but
  missing or unavailable; the provider model list is not contacted in those cases.
- **Auth clarified:** there are no accounts or inbound credentials on the public API; any
  client-supplied `Authorization` header is ignored and the server authenticates to Groq
  only with the server-side `GROQ_API_KEY`. This is covered by a regression test.
- **Concurrency slots:** release is verified on success, cancellation, quota failure and
  provider error; failed release is swallowed and the slot expires after its TTL.

### Changed

- Version raised to **0.70.1**; README, NOTICE, BETA and version references updated.
- Tests: shared-limiter failure, invalid response, timeout, refused reservation, concurrency,
  recovery, slot release/expiry, health shared limit and PT/EN local fallback UI.
- Performance work for the homepage is kept as a separate change so this security release
  can be published independently.

## 0.70.0 — 2026-12-18

### Added

- **Platform galleries (`/design/platforms` and `/design/platforms/<slug>`):** 20 platform
galleries with categories, search, 168 items (108 components and 60 original interactive
experiences, three per platform), 60 unique engines, 40 individual dossiers (advantages,
limitations, use cases, alternatives and examples), accent/speed/density controls that change
  the result, saving in the single `ddx-saved-v1` store, Creative Boards, editable Creative Mixer
  recipes, Workspace items, prompt/tokens export and deep links `?item=<id>`.
- **Reference image analysis (`/design/reference`):** local pixel analysis with measured palette,
  luminance, saturation, contrast, spatial metrics and eight reference fixtures; estimates for
  visual style, typefaces, materials, effects and real library components; actions to copy CSS
  tokens or the implementation brief, open live demos, open the style page and compose an
  editable Mixer recipe. The image is decoded in the browser and never uploaded.
- **AI Hub (`/ia`) and AI Security Lab (`/security/ai`):** verified AI platform profiles, local
  demos that call no model, a resource radar, OWASP Top 10 for LLM applications 2026 and a local
  defensive lab with 3 scenarios and 9 progressive challenges using fictional `.invalid` data.
- **Universal integration:** the command palette, assistant context, recommendations, Favorites,
  Creative Boards and Workspace resolve gallery and experience items; discovery actions are
  grouped behind a disclosure on catalogue pages.
- **Saved data compatibility:** 0.69.0 `ddx-saved-v1`, `ddx-favorites` and Workspace data load
  without loss; the old favourites key is migrated into the shared store and kept in place.
  Exported 0.69.0 files (without `gallery`/`mixers`) import cleanly.

### Changed

- Version raised to **0.70.0**; README, BETA, FEATURES, TESTING, PRIVACY, HOSTING and NOTICE updated.
- Favorites hydration is asserted explicitly with the app's `html[data-hydrated="true"]` signal
  in the regression test instead of a network-idle wait.
- Gallery previews choose a readable accent ink locally (`accentInk`); `CssToggle`, `FaqAccordion`
  and `SplitHover` accessibility fixes; mobile deep links scroll to the selected item.

- First real-user feedback pass, applied across the platform:
  - **Legibility and contrast:** secondary text tokens raised in all three themes
    (`--fg-muted`, `--fg-faint`), stronger focus rings, `prefers-contrast: more` support,
    theme-aware select chevrons, and larger, clearer text in the assistant (answers 15.5 px,
    main descriptions 15–16 px, wider line measure, bigger cards, inputs, labels and touch
    targets).
  - **Colour coherence:** removed per-section hues from the route light and the click veil
    (including the copper/yellow veil on `/design`); every route now uses the Matrix accent
    family. Fixed fixed-light text and colours in the design-lab previews and the paper-theme
    studio buttons.
  - **Assistant clarity:** plain-language descriptions of what it does, clearer per-visitor,
    service and token limits, localized EN strings (compare, create plan, fallback, cancel),
    improved local-search and 429/limit messages with the exact limit and next step, and a
    plain-language rule in the system prompt.
  - **Autonomous evaluation:** new `npm run audit:experience` script checks rendered WCAG AA
    contrast on six key pages in all three themes and colour-coherence invariants; 3,903 text
    elements checked, 0 failures, 969 over gradients/images counted as unmeasured, coherence
    pass (report in `docs/visual-audit/experience.json`).
- Visual review before publishing (2026-12-17):
  - **Rendered-pixel contrast:** audit of 33 states (`ink`, `paper`, `amoled` × desktop/mobile)
    on `/`, `/explore`, `/design`, `/library`, `/assistant`, `/effects` and `/lab/glass`
    comparing a text-visible frame with a text-hidden frame: 159 failures before → **0
    failures** after (9,009 elements measured, 2,790 over gradients/images/canvas/Liquid Glass,
    141 unmeasured). Fixed dark label chips and glass panels in demos, dark preview stages for
    library palettes, readable world counts/study notes, kickers, breadcrumbs, help bubble,
    spatial title plate/overline/material labels, accent badges and the y2k/matrix/futurism
    swatch labels.
  - **Local identity:** per-route `--area-accent` tokens (copper for design, cyan for effects,
    lime for catalogue, etc.) with darker paper overrides; hero gradients, hairlines and
    kickers use the local hue, while the route light, click veil and primary actions stay
    Matrix green. Library worlds keep their own palettes.
  - **Assistant:** 15.5 px prose, 15 px suggestions/input, 14 px cards/sidebar; auto-scroll now
    stops at the start of the answer instead of jumping to the bottom; new “O que faz” card;
    clearer limits (shared vs per-instance counter) and “O que não faz”; neutral badge in local
    mode; readable chip behind the provider note.
  - **Liquid Glass fix:** removed manual `-webkit-backdrop-filter` declarations so the CSS
    build emits both prefixed and unprefixed forms; Chromium now applies the blur on
    `.glass-panel`, `.glass-chip`, `.ddx-glass` and `.ddx-glass-panel` (verified computed
    `blur(22px) saturate(1.55)`).
  - **Interaction fix:** facet popovers focus with `preventScroll`, so opening Price no longer
    jumps the catalogue by 160 px (filter-facet E2E).
  - **Verification:** TypeScript 0, ESLint 0, Vitest 699/699 (93 files), production build exit 0,
    `audit:experience` 18 states / 0 failures / coherence pass, `audit:visual`-style effects check
    pass (hover, focus ring, green veil, reduced motion, reduced quality, glass slider),
    local performance parity before/after (home JS 396.9→396.8 kB, total 714→715 kB, LCP
    252→276 ms second run). The previously published production measured slower on the same
    browser because of the host/network (LCP 512–784 ms; home JS 593.5 kB, total 902 kB).
    Playwright Chromium 204/204 passed (3.7 min, including filter-facet after the preventScroll
    fix).
  - **Production deployment and validation (2026-12-17, code `e5a4758`):** Vercel Production
    Ready in 53 s; `/settings` showed `0.69.0` / `e5a4758` / 14:45 UTC. 48 visual states
    (ink/paper/amoled × desktop/mobile × 8 pages) returned 200 with no overflow, console errors
    or failed resources. `GET /api/chat` and `/api/ai/health` reported Groq
    `openai/gpt-oss-120b` reachable with `store:"shared"`; PT/EN answers returned 200 without
    key leaks; the third immediate request returned app 429 and Upstash recorded 2 accepted
    requests and 4,347 reserved tokens (budgets 6,000/min and 160,000/day), with no increment
    for the rejected one and `inflight=0`. Deterministic recommend/architect endpoints returned
    identical results twice. Lighthouse 13.8 production: mobile home 99, assistant 100,
    design 100, explore 100, library 96; desktop assistant 100; all seven runs scored
    accessibility/best practices/SEO 100 and logged 0 console errors/0 bad requests (desktop
    home 68 is the known headless WebGL TBT limitation). Axe production: 60 pages, 0
    violations. Production smoke 9/9, Playwright 25/25 (product, filter-facet, assistant-link,
    library). No new services, variables, paid plans or firewall changes; temporary env file
    deleted. Reports: `docs/visual-audit/production-2026-12-17.json`, `docs/visual-audit/a11y.json`.
- Activated the Groq-backed AI assistant in the public beta with zero-cost layered controls:
  Vercel Bot Protection `Challenge`, Vercel WAF rule of 8 requests/60 s per IP on
  `POST /api/chat`, atomic app limits (4/10 min and 12/day per IP; 2/min and 75/day global;
  6,000 tokens/min and 160,000 tokens/day; 2 concurrent streams), 600-token default output cap
  (128–1200), 3000-char history trim, 30 s provider timeout, and Groq free-tier caps (100 RPD,
  8,000 TPM, 200,000 TPD).
- Enabled the shared Upstash for Redis counter in Production through the Vercel Marketplace
  (`KV_REST_API_URL`/`KV_REST_API_TOKEN`, free plan, no card); the limiter accepts both those
  names and `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` and keeps the memory fallback.
- Availability and clarity improvements: check-first atomic limits (rejected requests do not
  spend quota), token-budget reservation per request, UTC-aligned daily windows, shorter prompt
  (5 resources, universal block, 1 alternative; 1,094–1,652 system-prompt tokens), clearer 429
  messages (PT/EN) including non-JSON proxy responses, and mobile status badge
  `IA ativa · <modelo>`.
- Added Upstash Redis REST shared counters with in-memory fallback; clear PT/EN 429 messages with
  `retry-after` and deterministic search fallback; daily-quota detection; health route skips
  the provider when disabled and caches models for 10 min.
- Production Vercel environment: `GROQ_API_KEY` (Secret), `AI_DISABLED=0`,
  `AI_MAX_TOKENS=600`, `TRUST_PROXY=1`, `PLAYGROUND_NETWORK=off`.

### Validation

- 0.70.0 gates (2026-12-18): TypeScript 0, ESLint 0, Vitest **772/772** (103 files), production
  build exit 0, `npm audit --audit-level=high` 0 vulnerabilities. Full Playwright on the local
  production build: **Chromium 220 passed** (3.9 min), **Firefox 207 passed + 13 skipped**
  (4.6 min), **WebKit 207 passed + 13 skipped** (7.4 min), 0 failures; includes the new
  compatibility, privacy and offline standalone-export tests. Details in `docs/TESTING.md` and
  `docs/RELEASE-0.70.md`.
- Earlier beta validation (0.69.0 build): TypeScript 0, ESLint 0, Vitest 699/699 (93 files), build exit 0; live local Groq test 7/7
  PT/EN; 429, 502 and guard checks passed; temporary Upstash database test passed.
- Production validation on 2026-12-16 (code `9d1dad3`): `GET /api/chat` reported
  `store:"shared"` and limits 75/day, 6,000 tokens/min and 160,000 tokens/day; PT/EN answers
  returned 200 on `openai/gpt-oss-120b` with no key leak; a third request in the same minute
  returned the app 429 (`retry-after: 54`) with deterministic fallback; Upstash counters held
  2 requests and 4,772 reserved tokens and the rejected request incremented none; the mobile
  390 px badge was visible with no overflow. Earlier on code `f42f314`, Vercel Bot Protection
  challenged a non-browser request and a burst hit the Vercel WAF 429
  (`X-Vercel-Mitigated: deny`).
- Playwright Chromium on the local production build: **204/204** (3.4 min), including 4/4
  focused assistant tests (no provider, provider failure, daily quota fallback, mobile status).
- Experience audit after the feedback pass (2026-12-16, production build on 127.0.0.1:3115):
  TypeScript 0, ESLint 0, Vitest 699/699, build exit 0; 4/4 focused assistant E2E passed;
  `experience-audit` measured 4,053 text elements across ink/paper/amoled on `/`, `/explore`,
  `/design`, `/library`, `/assistant`, `/settings`: 0 contrast failures (1,023 elements over
  gradients/images reported as unmeasured, not as passes); colour coherence pass.

## 0.69.0 — 2026-12-15

Final 0.69.0 candidate, prepared for public release and the CodeNexus competition.

### Added

- 1,131-resource verified catalogue, universal library (736 entries), Effect Atlas (45
  effects), Creative Mixer, Creative Boards and Build My Vision project architect.
- Interactive labs: 13 security labs, 20 advanced Signature Lab demos, 24 motion presets and
  103 original prompts with Prompt Studio.
- Local Workspace with project export/import (JSON/Markdown) and no server storage.
- Full PT-PT/EN interface, Matrix Dark/Light themes, graphics quality modes, reduced motion,
  PWA manifest/service worker and mobile navigation.
- Public-edition asset policy: self-drawn monograms and honest pending-preview states replace
  third-party brand marks, website captures and repository cards; OFL texts for fonts and
  licence texts for all 9 icon sets are included.
- Public AI/network defaults: `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off`, with real `503`
  responses and clean deterministic fallbacks.
- CI workflow (typecheck, ESLint, Vitest, build, dependency audit, Playwright Chromium) and
  `NOTICE.md` with licence attribution.

### Changed

- README rewritten in Portuguese and English, with authentic public-edition captures,
  catalogue-derived numbers and the required CodeNexus acknowledgement.
- Public edition prepared from a clean export with no old history, no `.env.local`, no
  browser profiles, traces or temporary files.
- Playwright config deterministically disables AI and the network playground; the API Hub
  test verifies that no request is sent before the button press and that the disabled policy
  is reported.

### Fixed

- Assistant bundle regression from the 0.69 polish pass (palette contract + SSR empty state).
- Systems page horizontal overflow on 390 px viewports.
- Creative Board collection selection feedback and mobile layout issues carried from 0.68.

### Validation

- TypeScript 0 errors, ESLint 0 errors/warnings, Vitest 676/676 on the public edition
  (680/680 on the development seed), production build exit 0, `npm audit --audit-level=high`
  0 vulnerabilities.
- Chromium/Firefox/WebKit Playwright runs on the 0.69.0 development build: 202/202,
  189 + 13 skipped and 189 + 13 skipped, 0 failures.
- Lighthouse mobile medians on the development build: `/` 99, `/library` 95, `/assistant` 91
  (clean runs 100), `/mixer` 99; accessibility, best practices and SEO 100.
- See `docs/TESTING.md` for scope and remaining limitations.
