# Security by deployment shape — 0.70.1 public edition

Updated: 2026-12-18. This note states what each control does, what it does not do and which
deployment shape it protects. It is not an independent security audit.

## Deployment shapes

| Shape | What runs | What the controls assume |
| --- | --- | --- |
| **Local, one person** | `next start` on `127.0.0.1`, one process, no proxy | No untrusted network. The limiter is a courtesy, not a boundary |
| **Single public instance** | One process behind a proxy that overwrites `X-Forwarded-For` | One shared answer bucket per instance |
| **Public, distributed (including Vercel)** | Several processes or serverless instances | **Covered for AI by layers:** Vercel Bot Protection (`Challenge`) and a WAF rule of 8 requests/60 s per IP on `POST /api/chat`, atomic app limits (per-IP/global request and token budgets; shared via Upstash Redis REST, active in Production), and Groq free-tier account caps. If the configured shared store is unreachable, slow or returns an invalid response, `/api/chat` and `/api/ai/health` fail closed without calling Groq. `PLAYGROUND_NETWORK=off` on the public deployment |

## Public-edition switches and verified behaviour

| Variable | Public value | Observed behaviour |
| --- | --- | --- |
| `AI_DISABLED` | `0` in Production (beta) | `POST /api/chat` works with layered limits; setting `1` → `503 {"error":"disabled"}`, `/api/ai/health` → `configured:false`, `mode:"local"`; assistant uses deterministic catalogue search |
| `GROQ_API_KEY` | Vercel Production Secret | Server-only key; never in `NEXT_PUBLIC_*`, repository, logs or preview/development environments |
| `AI_MAX_TOKENS` | `600` | Output cap 128–1200; default 600 |
| `TRUST_PROXY` | `1` on Vercel | Per-IP keys from `x-forwarded-for` only because Vercel overwrites the header |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` (Upstash for Redis, Vercel Marketplace) | Production only (active); unset elsewhere | Shared counters and concurrency slots across instances; Upstash free plan, no card. `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` are also accepted. If unreachable or slow, the assistant fails closed to the deterministic local fallback; in Vercel Production a missing pair also blocks generation. Memory per instance is used only in local development without a shared store |
| `PLAYGROUND_NETWORK` | `off` | `POST /api/playground` → `503 {"error":"network-disabled"}`; page, endpoint list and examples remain available |

No credential is placed in `NEXT_PUBLIC_*`, committed files or logs.

## CSP (`next.config.ts`, production only)

- `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`,
  `form-action 'self'`, `connect-src 'self'`.
- `script-src 'self' 'unsafe-inline'` and `style-src 'self' 'unsafe-inline'`.
  The app writes CSS custom properties as inline style attributes and Next emits its own
  inline bootstrap. A nonce would force dynamic rendering on every page.
- **Risk:** an injected inline script would run. Mitigations are the absence of HTML
  injection paths: no `dangerouslySetInnerHTML` with user data, Markdown rendering rejects
  raw HTML, and SVG sanitisation in `lib/icon-svg.ts`.
- **Not done:** hashes or nonces; a strict CSP needs a rendering/build change.

## Headers

`next.config.ts` sets CSP, `Strict-Transport-Security` (production), `X-Frame-Options: DENY`,
`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP and CORP.
The running public build was checked and returns these headers.

## Rate limits (`lib/rate-limit.ts`)

- Layered limits in production:
  - Vercel Bot Protection: `Challenge` for non-browser traffic.
  - Vercel WAF: one rule on `POST /api/chat`, 8 requests/60 s per IP, fixed window, regional
    counters (Hobby plan limits: 1 rule, 10 s–10 min window).
  - Application (`lib/rate-limit.ts`, `lib/ai/limits.ts`): atomic check-first windows — 4
    requests/10 min and 12/day per IP; 2 responses/min and 75/day global; 6,000 tokens/min and
    160,000 tokens/day reserved per request; 2 concurrent streams; 600 output tokens (128–1200);
    3000-char history trim; 30 s provider timeout; shared 10 requests/min on `/api/ai/health`.
    Daily windows align with UTC midnight; rejected requests do not consume quota. Each model
    fallback attempt reserves its own request and token budget before calling the provider.
  - Shared store: Upstash Redis REST — active in Production through the Vercel Marketplace
    variables `KV_REST_API_URL`/`KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL`/
    `UPSTASH_REDIS_REST_TOKEN`) with Lua scripts for windows and concurrency slots; free plan
    without a card. When configured, a timeout, error or invalid response fails closed: `/api/chat` and
    `/api/ai/health` return 503 without calling the provider and the assistant uses the
    deterministic local fallback; in Vercel Production the variables are mandatory. Memory per
    instance is used only in local development without a shared store.
  - Provider: Groq free tier measured on 2026-12-16 (100 requests/day, 8,000 tokens/minute;
    published 200,000 tokens/day) as the final account cap, with daily-quota detection on 429.
- `TRUST_PROXY` is off by default. Behind a proxy it is correct only when the proxy
  **overwrites** `x-forwarded-for`; otherwise callers can mint buckets. On Vercel it is set to
  `1` because the platform overwrites that header.
- Messages on 429 are clear in PT/EN, include `retry-after` and `mode:"local"`; the assistant
  keeps the deterministic catalogue search as fallback.
- **Decision:** the public beta runs with these layers and a zero-cost policy: no paid plans,
  no card on file, no automatic charges. `AI_DISABLED=1` is the emergency off switch.

## SSRF and outbound requests

- `lib/pinned-fetch.ts` resolves once, validates the address, then connects to that exact
  IP with `https.request` and a fixed `lookup`. Redirects are not followed. TLS and SNI
  stay intact. Tests cover changed DNS answers, refused certificates, timeouts and byte caps.
- The playground is limited to an approved endpoint list; `PLAYGROUND_NETWORK=off` removes
  outbound access entirely.
- No user-supplied URL reaches `fetch` in assistant or catalogue paths.
- AI provider requests go only to the configured fixed provider base URL; the key is read
  from `process.env` on the server only and is stored as a Vercel Production Secret.

## Local state and privacy

- Profile, saved items, boards, recipes and Workspace live in `localStorage` and are never
  synchronised. There are no accounts and nothing server-side to steal.

## Deployment checklist (Vercel)

- [ ] Project `devdocx` connected to `MatrixChill/DevDocX` via the official Git integration.
- [ ] Framework preset Next.js, Node 24 (`.nvmrc`), `npm ci`, `npm run build`.
- [ ] Environment (Production): `AI_DISABLED=0`, `PLAYGROUND_NETWORK=off`, `GROQ_API_KEY`
      Secret, `AI_MAX_TOKENS=600`, `TRUST_PROXY=1`; Upstash Marketplace variables
      (`KV_REST_API_URL`/`KV_REST_API_TOKEN`) in Production only.
- [ ] Firewall live: Bot Protection `Challenge` and the 8 req/60 s per-IP rule on
      `POST /api/chat`.
- [ ] Deployment Protection enabled (Standard Protection / Vercel Authentication) for preview.
- [ ] Production verified: routes, API routes, fonts/images, search, Mixer, Boards, Workspace,
      Systems, i18n, PWA, graphics modes, mobile navigation, security headers; `GET /api/chat`
      reports limits and `store:"shared"`, `/api/ai/health` reports `configured:true`; real PT/EN
      questions work; rate limit and bot challenge observed.
- [ ] `AI_DISABLED=1` switch verified to return 503 without calling the provider.

## What is not claimed

- No independent security audit or penetration test has run.
- `npm audit --audit-level=high` reports 0 known vulnerabilities, which is not the same as
  “no vulnerabilities”.
- WebKit is not Safari; no iOS device was used.
- CSP cannot be strict until inline runtime writes are removed.
- WAF rule counters are regional. The shared Upstash store is active in Production; its
  fail-closed behaviour when unreachable is covered by isolated tests, but real cross-region
  failure and load were not exercised. There are no accounts or inbound authentication on the
  public API; `Authorization` headers from clients are ignored.
