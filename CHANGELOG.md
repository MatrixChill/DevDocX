# Changelog

All notable changes to DevDocX are recorded here. The project follows semantic versioning
for the application (`0.x` until a stable `1.0`).

## Unreleased — 2026-12-16

### Changed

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

- TypeScript 0, ESLint 0, Vitest 699/699 (93 files), build exit 0; live local Groq test 7/7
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
