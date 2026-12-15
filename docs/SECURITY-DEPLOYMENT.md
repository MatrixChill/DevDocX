# Security by deployment shape — 0.69.0 public edition

Updated: 2026-12-15. This note states what each control does, what it does not do and which
deployment shape it protects. It is not an independent security audit.

## Deployment shapes

| Shape | What runs | What the controls assume |
| --- | --- | --- |
| **Local, one person** | `next start` on `127.0.0.1`, one process, no proxy | No untrusted network. The limiter is a courtesy, not a boundary |
| **Single public instance** | One process behind a proxy that overwrites `X-Forwarded-For` | One shared answer bucket per instance |
| **Public, distributed (including Vercel)** | Several processes or serverless instances | **Not covered for AI.** In-memory limits are per process. The public edition therefore sets `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off` |

## Public-edition switches and verified behaviour

| Variable | Public value | Observed behaviour |
| --- | --- | --- |
| `AI_DISABLED` | `1` | `POST /api/chat` → `503 {"error":"disabled"}`; `/api/ai/health` → `configured:false`, `mode:"local"`; assistant uses deterministic catalogue search |
| `PLAYGROUND_NETWORK` | `off` | `POST /api/playground` → `503 {"error":"network-disabled"}`; page, endpoint list and examples remain available |
| Secrets | none on Vercel | No Groq/OpenAI key in project variables; `.env.local` stays local and ignored |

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

- Fixed window, in memory: 12 requests / 10 min per key, 60 / day per key and 240 / 10 min
  per process.
- `TRUST_PROXY` is off by default. Behind a proxy it is correct only when the proxy
  **overwrites** `x-forwarded-for`; otherwise callers can mint buckets.
- On Vercel/serverless, each instance has its own counters, so the limit multiplies with the
  number of instances. Vercel WAF rate limiting is available on all plans, but the Hobby plan
  includes 1 rule with a 10 s–10 min window and regional counters; it is not enabled by
  default and does not replace validating limits, cost and policy before turning AI on.
- **Decision:** keep `AI_DISABLED=1` on the public deployment until an edge/shared limiter
  and cost limits are validated and approved.

## SSRF and outbound requests

- `lib/pinned-fetch.ts` resolves once, validates the address, then connects to that exact
  IP with `https.request` and a fixed `lookup`. Redirects are not followed. TLS and SNI
  stay intact. Tests cover changed DNS answers, refused certificates, timeouts and byte caps.
- The playground is limited to an approved endpoint list; `PLAYGROUND_NETWORK=off` removes
  outbound access entirely.
- No user-supplied URL reaches `fetch` in assistant or catalogue paths.
- AI provider requests, when enabled locally, go only to the configured fixed provider base
  URL; the key is read from `process.env` on the server only.

## Local state and privacy

- Profile, saved items, boards, recipes and Workspace live in `localStorage` and are never
  synchronised. There are no accounts and nothing server-side to steal.

## Deployment checklist (Vercel)

- [ ] Project `devdocx` connected to `MatrixChill/DevDocX` via the official Git integration.
- [ ] Framework preset Next.js, Node 24 (`.nvmrc`), `npm ci`, `npm run build`.
- [ ] Environment: `AI_DISABLED=1`, `PLAYGROUND_NETWORK=off`; no provider key.
- [ ] Deployment Protection enabled (Standard Protection / Vercel Authentication) for preview.
- [ ] Preview verified: routes, API routes, fonts/images, search, Mixer, Boards, Workspace,
      Systems, i18n, PWA, graphics modes, mobile navigation, security headers.
- [ ] No automatic production deployment before final approval.

## What is not claimed

- No independent security audit or penetration test has run.
- `npm audit --audit-level=high` reports 0 known vulnerabilities, which is not the same as
  “no vulnerabilities”.
- WebKit is not Safari; no iOS device was used.
- CSP cannot be strict until inline runtime writes are removed.
