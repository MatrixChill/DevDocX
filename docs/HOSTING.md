# Hosting

## Requirements

- Node.js 20.9+ (built and tested on Node 24 LTS; `.nvmrc` pins 24)
- npm 10+ with the committed `package-lock.json`
- No database or external account required for the catalogue, search or tools; the public beta AI uses a server-only Groq key and shared Upstash counters (active in Production)

## Local build and run

```bash
npm ci
npm run build
npm run start        # http://127.0.0.1:3000
```

`npm run start` binds to loopback on purpose. Behind a reverse proxy, keep that binding and
proxy public traffic to it.

## Environment

| Variable | Public value | Meaning |
| --- | --- | --- |
| `AI_DISABLED` | `0` (Production beta) / `1` local default | hard off switch for generative answers; `1` returns 503 and local search mode. Vercel Production runs `0`; `.env.example` keeps `1` as the safe local default |
| `PLAYGROUND_NETWORK` | `off` | removes outbound network access from `/api/playground`; returns 503 |
| `GROQ_API_KEY` | **Vercel Secret (Production)** | preferred provider key; server-side only, never in client, Git or logs |
| `GROQ_MODEL` | optional | Groq model (default `openai/gpt-oss-120b`) |
| `GROQ_FALLBACK_MODEL` | optional | fallback model (default `openai/gpt-oss-20b`) |
| `AI_MAX_TOKENS` | `600` | output token cap (128–1200, default 600) |
| `AI_API_KEY` / `AI_BASE_URL` / `AI_MODEL` | unset | fallback OpenAI-compatible provider |
| `OPENAI_API_KEY` | unset | alias used when `AI_API_KEY` is absent |
| `TRUST_PROXY` | `1` on Vercel | use per-IP keys from `x-forwarded-for` only behind a proxy that overwrites it; unset/empty locally |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (or Vercel Marketplace `KV_REST_API_URL` / `KV_REST_API_TOKEN`) | active in Production (Marketplace pair); unset locally | shared Redis REST counters and concurrency slots for per-IP/global request and token limits across instances; Upstash free plan, no card |

Never prefix these with `NEXT_PUBLIC_*`, and never commit real values.

## Vercel

The intended public project is `devdocx` on the Vercel **Hobby** plan (non-commercial use),
connected through the official GitHub integration.

- **Framework preset:** Next.js (no static export; API routes and dynamic rendering are
  required).
- **Node:** 24 from `.nvmrc`.
- **Install command:** `npm ci`.
- **Build command:** `npm run build`.
- **Environment variables (Production):** `AI_DISABLED=0`, `PLAYGROUND_NETWORK=off`,
  `GROQ_API_KEY` (Secret), `AI_MAX_TOKENS=600`, `TRUST_PROXY=1` and
  `VERCEL_PREVIEW_FEEDBACK_ENABLED=0` (so Vercel Toolbar's `vercel.live` script is not
  injected, as it is blocked by the strict CSP). Optional:
  the shared limiting store comes from the Upstash for Redis integration in the Vercel
  Marketplace (free plan, no card), which injects `KV_REST_API_URL`/`KV_REST_API_TOKEN` in
  Production (also accepted: `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`). Never add a
  provider key to preview/development or `NEXT_PUBLIC_*`.
- **Deployment Protection:** Vercel Authentication for preview deployments (available on
  Hobby). Password Protection is not available on Hobby. If a protected preview must also
  keep an automatically created production URL private, use All Deployments until the
  project is ready to publish.
- **Git integration:** pushes to `main` deploy to production; preview deployments remain
  protected. Production is live at `https://devdocx-web.vercel.app` since 2026-12-15.
- **Rate limiting and abuse controls (live):** Vercel Bot Protection is set to `Challenge`;
  one Vercel WAF rule limits `POST /api/chat` to 8 requests/60 s per IP (Hobby: 1 rule,
  10 s–10 min window, regional counters). Application limits are atomic and check-first: 4/10 min
  and 12/day per IP; 2/min and 75/day global; 6,000 tokens/min and 160,000 tokens/day reserved per
  request; 2 concurrent streams; 600 output tokens (128–1200); 3000-char history trim; daily
  windows aligned with UTC midnight. The shared Upstash for Redis counter is active in
  Production (Marketplace `KV_REST_API_URL`/`KV_REST_API_TOKEN`), so per-IP/global counters and
  concurrency slots are shared across instances. The Groq free tier (100 RPD, 8,000 TPM,
  200,000 TPD) is the final cap with a safety margin.
- **Free-tier limits:** Hobby is for non-commercial use and has fair-use limits on fast data
  transfer, function duration and image transformations. No paid plan, domain or trial is
  required.

## Other platforms

- **Node host / VPS**: `next build` + `next start` behind Nginx or Caddy. Enable HTTP/2 and
  gzip or Brotli for HTML/JS/CSS.
- **Container**: build and start as above; mount nothing, the catalogue is baked into the
  build.
- **Static-only hosts**: `/explore` and the API routes are dynamic. A purely static export
  would lose search, filters and the assistant. Use a Node runtime.

## Caching

- Static pages are prerendered at build time; serve them with long-lived immutable caching
  for hashed assets.
- `/api/search` and `/api/resources` are cheap and stateless; cache briefly at the edge if
  desired.
- `/api/chat` must not be cached.

## Limits of the deployment

- The shared rate limiter uses Upstash Redis REST when configured (active in Production through
  the Vercel Marketplace `KV_REST_API_URL`/`KV_REST_API_TOKEN`, or `UPSTASH_REDIS_REST_URL`/
  `UPSTASH_REDIS_REST_TOKEN`). When configured, Upstash is authoritative: if it is unreachable or
  slow, the assistant fails closed and uses the deterministic local fallback, without calling
  Groq. In Vercel Production the shared store is mandatory. Memory per instance is used only in
  local development without a shared store; the Vercel Bot Protection/WAF and the Groq account
  caps remain independent layers.
- The verification script is a maintenance task, not a runtime dependency. Run it locally or
  in CI and commit the regenerated `lib/data/verification.json`.
- The service worker registers in production only. It caches same-origin GETs; bump the cache
  name in `public/sw.js` when changing the shell.

## Validated production rollout and rollback (0.70.0)

Current public production deployment: `https://devdocx-web.vercel.app` points to
`dpl_8ZFGuZQMjRpKxtDDRBHpHhFqgQP5` (project `devdocx`, Production, Ready 2026-12-17 15:05 UTC,
commit `33185f2`, version 0.69.0). This is the rollback target.

Vercel **Preview** currently has no environment variables (the Production secrets and Upstash
variables exist only in Production). Do not copy `GROQ_API_KEY` or Upstash credentials to
Preview or any public URL.

Strategy to validate 0.70.0 with real Production configuration before the public domain changes:

1. **Local gate:** `npm run typecheck && npm run lint && npm test && npm run build`, dependency
audit, Playwright (three engines), axe and Lighthouse against the local production build.
2. **Preview without secrets:** create a normal Preview deployment (`vercel deploy`, no `--prod`).
It runs with `AI_DISABLED=1` by default, so it validates the build, routes, layout and the
assistant's deterministic fallback without exposing Production credentials.
3. **Production build with the alias held back:** after the owner authorises deployment, run
`vercel deploy --prod --skip-domain`. Vercel builds with the existing Production variables
(`AI_DISABLED=0`, `GROQ_API_KEY` as a Secret, `AI_MAX_TOKENS=600`, `TRUST_PROXY=1`,
`PLAYGROUND_NETWORK=off`, `KV_REST_API_*` for Upstash) but does **not** move
`devdocx-web.vercel.app` yet. The command returns a unique deployment URL.
4. **Validate the unique Production URL:** check `/settings` (version `0.70.0`, new commit, fresh
build time), `/api/chat` GET (`configured:true`, `store:"shared"`, limits 75/6000/160000),
`/api/ai/health` (`reachable:true`), one PT and one EN answer, the 429 fallback and that
Upstash counters increment only for accepted requests. Check the new routes and a browser smoke.
5. **Promote only after passing:** `vercel promote <deployment-url>` moves the public alias to the
validated deployment. Confirm the live domain serves the new version and run a short smoke.

**Rollback:** use Vercel Instant Rollback / `vercel rollback` (or `vercel promote` on the previous
deployment) to point `devdocx-web.vercel.app` back to `dpl_8ZFGuZQMjRpKxtDDRBHpHhFqgQP5` in
seconds. No database migration or stored-data change is involved; local user data in browsers is
unaffected because both versions read the same `localStorage` keys and 0.70.0 only adds optional
fields. If a code revert is needed, revert the release commit on `main`; do not rewrite history
while the production alias is being rolled back.

## Checklist before publishing

- [ ] `npm run typecheck && npm run lint && npm test && npm run build`
- [ ] `npm audit --audit-level=high`
- [ ] Environment variables set on the host (`AI_DISABLED=0` for the active beta,
      `PLAYGROUND_NETWORK=off`, `AI_MAX_TOKENS=600`, `TRUST_PROXY=1`, `GROQ_API_KEY` as a
      Secret in Production only; Upstash Marketplace vars in Production)
- [ ] Firewall live: Bot Protection `Challenge` and the 8 req/60 s per-IP rule on
      `POST /api/chat`
- [ ] Preview with Deployment Protection verified on the deployed origin
- [ ] Open `/`, `/library`, `/assistant`, `/mixer`, `/favorites`, `/workspace`, `/systems`,
      `/explore`, `/apis`, one `/resources/*`, `/manifest.webmanifest`, `/sw.js`
- [ ] Confirm `/api/chat` GET reports `configured:true`, the expected limits and `store:"shared"`,
      `/api/ai/health` reports `configured:true`, and `/api/playground` returns 503
      `network-disabled`; with `AI_DISABLED=1`, `/api/chat` returns 503 `disabled`
- [ ] Check fonts, icons, PWA manifest/service worker, security headers and 390 px navigation
