# Hosting

## Requirements

- Node.js 20.9+ (built and tested on Node 24 LTS; `.nvmrc` pins 24)
- npm 10+ with the committed `package-lock.json`
- No database or external account required for the catalogue, search or tools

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
| `AI_DISABLED` | `1` | hard off switch for generative answers; returns 503 and local search mode |
| `PLAYGROUND_NETWORK` | `off` | removes outbound network access from `/api/playground`; returns 503 |
| `GROQ_API_KEY` | **unset** | preferred provider key, local development only; server-side only |
| `GROQ_MODEL` | optional | Groq model (default `openai/gpt-oss-120b`) |
| `GROQ_FALLBACK_MODEL` | optional | fallback model (default `openai/gpt-oss-20b`) |
| `AI_MAX_TOKENS` | optional | output token cap (128–1200, default 700) |
| `AI_API_KEY` / `AI_BASE_URL` / `AI_MODEL` | unset | fallback OpenAI-compatible provider |
| `OPENAI_API_KEY` | unset | alias used when `AI_API_KEY` is absent |
| `TRUST_PROXY` | unset/empty | set to `1` only behind a proxy that overwrites `x-forwarded-for` |

Never prefix these with `NEXT_PUBLIC_*`, and never commit real values.

## Vercel

The intended public project is `devdocx` on the Vercel **Hobby** plan (non-commercial use),
connected through the official GitHub integration.

- **Framework preset:** Next.js (no static export; API routes and dynamic rendering are
  required).
- **Node:** 24 from `.nvmrc`.
- **Install command:** `npm ci`.
- **Build command:** `npm run build`.
- **Environment variables:** `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off`. Do not add a Groq
  key or any secret. Set `VERCEL_PREVIEW_FEEDBACK_ENABLED=0` so Vercel Toolbar's
  `vercel.live` script is not injected (it is blocked by the strict CSP).
- **Deployment Protection:** Vercel Authentication for preview deployments (available on
  Hobby). Password Protection is not available on Hobby. If a protected preview must also
  keep an automatically created production URL private, use All Deployments until the
  project is ready to publish.
- **Git integration:** pushes to `main` can deploy to production once approved; preview
  deployments protect work before approval. Do not enable automatic production deployment
  before the final public-release confirmation.
- **Rate limiting:** Vercel WAF rate limiting exists on all plans; Hobby includes 1 rule with
  a 10 s–10 min window and regional counters. It is not required while AI and outbound
  network access are disabled; validate limits, security and cost before enabling AI.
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

- The rate limiter is in-process (per instance). Multiple instances multiply the effective
  limit; put a shared limiter in front if AI is ever enabled publicly.
- The verification script is a maintenance task, not a runtime dependency. Run it locally or
  in CI and commit the regenerated `lib/data/verification.json`.
- The service worker registers in production only. It caches same-origin GETs; bump the cache
  name in `public/sw.js` when changing the shell.

## Checklist before publishing

- [ ] `npm run typecheck && npm run lint && npm test && npm run build`
- [ ] `npm audit --audit-level=high`
- [ ] Environment variables set on the host (`AI_DISABLED=1`, `PLAYGROUND_NETWORK=off`,
      no secrets)
- [ ] Preview with Deployment Protection verified on the deployed origin
- [ ] Open `/`, `/library`, `/assistant`, `/mixer`, `/favorites`, `/workspace`, `/systems`,
      `/explore`, `/apis`, one `/resources/*`, `/manifest.webmanifest`, `/sw.js`
- [ ] Confirm `/api/chat` returns 503 `disabled`, `/api/playground` returns 503
      `network-disabled`, `/api/ai/health` reports `configured:false`
- [ ] Check fonts, icons, PWA manifest/service worker, security headers and 390 px navigation
