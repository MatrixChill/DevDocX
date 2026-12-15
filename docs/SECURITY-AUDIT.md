# Security review — 0.69.0 public edition

Updated: 2026-12-15. This is a code and configuration review by the maintainer, not an
independent penetration test. It covers the public edition of 0.69.0; the development seed's
earlier review history is not part of this repository.

## Verdict

No vulnerability was found in the shipped runtime code that allows remote code execution,
authentication bypass (there are no accounts) or access to another user's local data. The
abuse paths around the paid AI route are documented and covered by tests.

The public edition keeps **both risky outbound features off by default**:

- `AI_DISABLED=1` — `POST /api/chat` returns **503** `{"error":"disabled"}` and
  `/api/ai/health` reports `configured:false`, `mode:"local"`.
- `PLAYGROUND_NETWORK=off` — `POST /api/playground` returns **503**
  `{"error":"network-disabled"}`.

Remaining limitations, documented rather than hidden:

1. Rate limiting is per process; it is not a global limit on Vercel's distributed
   infrastructure. This is why AI stays disabled publicly.
2. CSP still needs `'unsafe-inline'` for Next's bootstrap and runtime CSS variables.
3. No independent security audit has been performed.

## Reviewed surfaces

| Surface | Method |
| --- | --- |
| Route handlers (`/api/chat`, `/api/search`, `/api/resources`, `/api/discover`, `/api/library`, `/api/playground`, `/api/ai/health`) | code review, request guards, unit tests |
| Server Actions | none exist in this version |
| AI provider integration | code review of `app/api/chat/route.ts`; disabled publicly |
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

- **AI route:** same-origin check, 64 KiB body cap, per-IP/daily/process-wide limits, 30 s
  upstream timeout, 80,000-character output cap, key server-side only. Disabled publicly.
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
- No real Groq request in the public build (generation disabled).
- No strict CSP without `'unsafe-inline'`.
- No Safari, physical phone or screen-reader review.
- No verification that Vercel's logs drop IPs after a stated period; that is outside this
  repository.

## Deployment guidance

See `docs/SECURITY-DEPLOYMENT.md` and `docs/HOSTING.md`. The public Vercel deployment must
keep `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off` until edge/shared rate limiting, cost limits
and security validation are complete and approved.
