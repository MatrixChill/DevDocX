# Security review — 0.70.1 public edition

Updated: 2026-12-18. This is a code and configuration review by the maintainer, not an
independent penetration test. It covers the public edition of 0.69.0 with the 2026-12-16 AI
activation; the development seed's earlier review history is not part of this repository.

## Verdict

No vulnerability was found in the shipped runtime code that allows remote code execution,
authentication bypass (there are no accounts) or access to another user's local data. The
abuse paths around the paid AI route are documented and covered by tests.

The public beta keeps the network playground off and enables the AI route with layered controls:

- AI active in Production since 2026-12-16 with a server-only Groq key (Vercel Production
  Secret), Vercel Bot Protection `Challenge` and a Vercel WAF rule of 8 requests/60 s per IP
  on `POST /api/chat`, atomic check-first application limits (4/10 min and 12/day per IP;
  2/min and 75/day global; 6,000 tokens/min and 160,000 tokens/day; 2 concurrent streams;
  600 output tokens, max 1200; 3000-char history trim), shared Upstash Redis REST counters
  (active in Production through the Vercel Marketplace), and Groq free-tier account caps
  (100 RPD, 8,000 TPM, 200,000 TPD) with a safety margin.
- `AI_DISABLED=1` remains the emergency off switch — `POST /api/chat` returns **503**
  `{"error":"disabled"}` and `/api/ai/health` reports `configured:false`, `mode:"local"`
  without calling the provider.
- `PLAYGROUND_NETWORK=off` — `POST /api/playground` returns **503**
  `{"error":"network-disabled"}`.

Remaining limitations, documented rather than hidden:

1. The shared Upstash store is active in Production; if it is unreachable, slow or returns an
   invalid response, `/api/chat` and `/api/ai/health` fail closed to the deterministic local
   fallback and do not call the provider. In Vercel Production a missing store also blocks
   generation and the health provider call. WAF counters are regional.
4. There is no inbound authentication or user account on the public API; `/api/ai/health` is a
   public GET protected by the shared per-client limit, caching and fail-closed behaviour.
   Client-supplied `Authorization` headers are ignored and the Groq key is server-only.
2. CSP still needs `'unsafe-inline'` for Next's bootstrap and runtime CSS variables.
3. No independent security audit has been performed.

## Reviewed surfaces

| Surface | Method |
| --- | --- |
| Route handlers (`/api/chat`, `/api/search`, `/api/resources`, `/api/discover`, `/api/library`, `/api/playground`, `/api/ai/health`) | code review, request guards, unit tests |
| Server Actions | none exist in this version |
| AI provider integration | code review of `app/api/chat/route.ts`; active publicly with layered limits and live local PT/EN validation |
| Input validation | Zod schemas per route, body limits, parameter caps |
| Imports | local JSON imports in settings, workspace, saved and favourites; 512 KiB cap |
| Exports | client-side Blob downloads; no server rendering of user content |
| XSS | React text rendering; `dangerouslySetInnerHTML` only for static bootstrap/JSON-LD |
| SSRF | inventory of outbound calls; pinned-fetch tests |
| CSP and headers | `next.config.ts`; verified on the running public build |
| Dependencies | `npm audit --audit-level=high` → 0; lockfile inspected |
| Secrets | tracked files and clean public export scan; no `.env.local`, tokens or profiles |
| Privacy | local storage keys, cookies, AI payload review |
| Service worker | `public/sw.js` |
| Third-party assets | 445 brand SVGs included from open licensed sets (texts in `licenses/brands/`); website captures and repository cards excluded |

## Controls and real scope

- **AI route:** same-origin check, 64 KiB body cap, atomic check-first per-IP/global request and
  token limits, a separate request and token reservation for every model fallback attempt,
  2 concurrent streams with TTL expiry and release on stream end/cancel/error, 30 s provider
  timeout, 600-token default output cap (128–1200), 3000-char history trim, key server-side
  only, shared Upstash counters (active in Production), Vercel Bot Protection + WAF, and Groq
  free-tier caps. `AI_DISABLED=1` is the emergency off switch.
- **Health route:** shared 10 requests/min per client, model list cached 10 min, fail-closed
  503 when the shared store is unavailable or required but missing; no key or upstream payload
  is returned.
- **Playground:** allow-listed endpoint ids (never client URLs), IPv4/IPv6 private range
  refusal, HTTPS only, single DNS resolution with a pinned connection, no redirects, TLS
  verification kept, timeout and byte cap, per-client limit, small body limit. Disabled
  publicly.
- **Headers:** CSP (with documented `'unsafe-inline'`), HSTS in production,
  `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, Referrer-Policy,
  Permissions-Policy, COOP and CORP.
- **Secrets:** read from `process.env` on the server only; never in client code,
  `NEXT_PUBLIC_*`, repository files or logs.
- **Local state:** preferences, saved items, boards, recipes and Workspace remain in
  `localStorage`; no server profile or sync.

## Dependency hygiene

`npm audit --audit-level=high` reported **0 vulnerabilities** on the final public lockfile on
2026-12-15. This is not a guarantee of absence of vulnerabilities.

## Not verified

- No independent penetration test, fuzzing or load test.
- Real Groq requests were validated locally on 2026-12-16 (7/7 PT/EN, 429 and 502 fallbacks) and in Production on code `9d1dad3` (PT/EN 200, app 429 with fallback, shared Upstash counters verified); see `docs/AI-ASSISTANT.md`.
- No strict CSP without `'unsafe-inline'`.
- No Safari, physical phone or screen-reader review.
- No verification that Vercel's logs drop IPs after a stated period; that is outside this
  repository.

## Deployment guidance

See `docs/SECURITY-DEPLOYMENT.md` and `docs/HOSTING.md`. The public Vercel deployment runs AI
with the layered controls above; keep `PLAYGROUND_NETWORK=off` and use `AI_DISABLED=1` as the
emergency off switch. In Production the shared Upstash store is supplied by the Vercel
Marketplace (`KV_REST_API_URL`/`KV_REST_API_TOKEN`, or `UPSTASH_REDIS_REST_URL`/
`UPSTASH_REDIS_REST_TOKEN`); self-hosted multi-instance deployments must configure one of those
pairs or keep `AI_DISABLED=1`.
