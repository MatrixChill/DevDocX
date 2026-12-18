# Security policy

## Supported versions

The `main` branch and the 0.70.x line are supported for the public edition described here.
The 0.70.1 security release is prepared independently from homepage performance work.

## Reporting a vulnerability

Open a private security advisory on GitHub (`Security → Report a vulnerability`) or contact
the maintainer directly. Do not file a public issue with reproduction details.

Include the affected route/component, impact, reproduction steps and, if possible, a suggested
fix. Expect an acknowledgement within a few days.

## Threat model

DevDocX is a read-mostly catalogue with one optional outbound integration (the AI provider)
and no accounts. In the public beta, generative AI is active with layered limits; the network
playground is disabled.

| Surface | Risk | Mitigation |
| --- | --- | --- |
| `POST /api/chat` | API-key abuse, cost exhaustion, prompt injection | **Active in the public beta with layered limits**: key server-only; Vercel Bot Protection `Challenge` and WAF rule of 8 requests/60 s per IP; atomic app limits of 4/10 min and 12/day per IP, 2/min and 75/day global, 6,000 tokens/min and 160,000 tokens/day reserved per request, 2 concurrent streams (shared via Upstash Redis REST, active in Production; fails closed to the local deterministic fallback when unavailable); same-origin check, 64 KiB body cap, 30 s provider timeout, Zod schema, catalogue context treated as data, 600-token output cap (128–1200) and 3000-char history trim; Groq free-tier caps (100 RPD, 8,000 TPM, 200,000 TPD); `AI_DISABLED=1` is the emergency off switch (503, no provider call) |
| `/api/ai/health` | traffic amplification against the provider | shared 10 requests/min/client limit (Upstash; fails closed with 503 when unavailable, and in Production when unconfigured); no inbound auth exists and client `Authorization` is ignored; model list cached 10 min; no key or upstream payload returned; reports `configured:false` when disabled and does not call the provider |
| `POST /api/playground` | SSRF / abuse of outbound requests | **Disabled in public edition** (`PLAYGROUND_NETWORK=off` → 503); when enabled locally: endpoint allow-list, resolved-IP validation, pinned connection, no redirects, byte cap, 12/min/client, 4 KB body |
| `/api/search`, `/api/resources`, `/api/library`, `/api/discover` | enumeration, oversized responses | Zod validation, hard limits, no user-supplied URLs, per-client limits |
| Resource pages | XSS via catalogue fields | all catalogue text renders as React text; no `dangerouslySetInnerHTML` on catalogue data; outbound links use `rel="noreferrer noopener"` |
| AI output | prompt injection, injected markup | rendered as plain text; never inserted as HTML; retrieval slugs validated against the catalogue |
| Link verifier | SSRF towards the local network | maintenance script fetches only curated catalogue URLs; no user input |
| Local imports | oversized or malformed JSON | 512 KiB cap, format/shape checks; data stays in `localStorage` |
| Local favourites/collections/workspace | data leakage between users | `localStorage` only, never uploaded |
| PWA service worker | stale or injected assets | production-only registration; same-origin GETs; `/api/` excluded; no remote code |
| Secrets | exposure | `.env*` ignored; the Groq key exists only as a Vercel Production Secret, is read on the server only and is never sent to the client, committed or logged |
| Third-party assets | unauthorised redistribution | brands, website captures and repository cards are not included in the public edition |

## Deployment requirements

- The public beta uses layered controls: Vercel Bot Protection (`Challenge`) and a Vercel WAF
  rule of 8 requests/60 s per IP on `POST /api/chat`, atomic application limits (4/10 min and
  12/day per IP; 2/min and 75/day global; 6,000 tokens/min and 160,000 tokens/day; 2 concurrent
  streams), and the Groq free-tier account caps (100 requests/day, 8,000 tokens/min, 200,000
  tokens/day). The shared Upstash Redis REST store is active in Production through the Vercel
  Marketplace variables `KV_REST_API_URL`/`KV_REST_API_TOKEN` (direct
  `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` are accepted; free plan, no card), so
  per-IP, global, token and concurrency limits are shared across instances and each model
  fallback attempt reserves its own request and token budget. If the store is configured but
  unreachable, slow or returns an invalid response, `/api/chat` and `/api/ai/health` fail closed
  without calling the provider; they do not fall back to per-instance memory. In Vercel
  Production the shared store is required. A self-hosted multi-instance deployment without an
  edge limiter must configure Upstash or keep `AI_DISABLED=1`.
- `AI_DISABLED=1` remains the emergency off switch: `POST /api/chat` returns 503 and
  `/api/ai/health` reports `configured:false` without calling the provider.
- Keep `PLAYGROUND_NETWORK=off` on the public deployment.
- Per-client keys are only read with `TRUST_PROXY=1`, and that setting is correct only behind
  a reverse proxy that overwrites `x-forwarded-for`.
- The CSP still needs `'unsafe-inline'` for Next's bootstrap and runtime CSS variables. This is
  a known limitation, not a claim of a strict policy.
- TLS termination is handled by the host (Vercel). `Strict-Transport-Security` is emitted in
  production.
- No secrets belong in client components, screenshots, issues or logs, and never in
  `NEXT_PUBLIC_*` variables.

## Explicit non-goals

- The web app cannot install software on the user's machine. It links to official downloads and
  shows documented install commands only.
- The assistant cannot execute commands, browse arbitrary URLs or change permissions.
- No user accounts, so no cross-user authorisation surface exists. If accounts are added,
  authorisation must be enforced server-side with positive and negative tests.
- The Security Lab never captures credentials, sends user input to a third party or executes
  offensive tools.

## Dependency hygiene

```bash
npm audit --audit-level=high
npm outdated
```

Runtime and development dependencies are pinned in `package-lock.json` and listed with
licences in `docs/THIRD-PARTY-LICENSES.md`. On 2026-12-15, `npm audit --audit-level=high`
reported 0 vulnerabilities in this lockfile.

## Research and dual-use content

Tools with legitimate and abusive uses are labelled `dual-use` and carry an authorised
context. References kept only to understand an attack are labelled `threat-analysis`, are
excluded from assistant and beginner recommendations, and include no operational capture
instructions. Do not use this repository as authorisation to test a system you do not own.
