# Security policy

## Supported versions

The `main` branch and the 0.69.x line are supported for the public edition described here.
The 0.69.0 build is the reference release candidate for the CodeNexus competition.

## Reporting a vulnerability

Open a private security advisory on GitHub (`Security → Report a vulnerability`) or contact
the maintainer directly. Do not file a public issue with reproduction details.

Include the affected route/component, impact, reproduction steps and, if possible, a suggested
fix. Expect an acknowledgement within a few days.

## Threat model

DevDocX is a read-mostly catalogue with one optional outbound integration (the AI provider)
and no accounts. In the public edition, generative AI and the network playground are disabled
by default.

| Surface | Risk | Mitigation |
| --- | --- | --- |
| `POST /api/chat` | API-key abuse, cost exhaustion, prompt injection | **Disabled by default in public edition** (`AI_DISABLED=1` → 503); when enabled locally: key server-only, same-origin check, 64 KiB body cap, per-IP 12/10 min + 60/day, process-wide 240/10 min, 30 s upstream timeout, Zod schema, catalogue context treated as data, output cap |
| `/api/ai/health` | traffic amplification against the provider | 20 requests/min/client; no key or upstream payload returned; reports `configured:false` when disabled |
| `POST /api/playground` | SSRF / abuse of outbound requests | **Disabled in public edition** (`PLAYGROUND_NETWORK=off` → 503); when enabled locally: endpoint allow-list, resolved-IP validation, pinned connection, no redirects, byte cap, 12/min/client, 4 KB body |
| `/api/search`, `/api/resources`, `/api/library`, `/api/discover` | enumeration, oversized responses | Zod validation, hard limits, no user-supplied URLs, per-client limits |
| Resource pages | XSS via catalogue fields | all catalogue text renders as React text; no `dangerouslySetInnerHTML` on catalogue data; outbound links use `rel="noreferrer noopener"` |
| AI output | prompt injection, injected markup | rendered as plain text; never inserted as HTML; retrieval slugs validated against the catalogue |
| Link verifier | SSRF towards the local network | maintenance script fetches only curated catalogue URLs; no user input |
| Local imports | oversized or malformed JSON | 512 KiB cap, format/shape checks; data stays in `localStorage` |
| Local favourites/collections/workspace | data leakage between users | `localStorage` only, never uploaded |
| PWA service worker | stale or injected assets | production-only registration; same-origin GETs; `/api/` excluded; no remote code |
| Secrets | exposure | `.env*` ignored; keys never sent to the client; no keys in the public repository, Vercel project or logs |
| Third-party assets | unauthorised redistribution | brands, website captures and repository cards are not included in the public edition |

## Deployment requirements

- The in-memory rate limiter protects **one process**. A public multi-instance deployment must
  add an edge/WAF limiter or a shared store; until then run with `AI_DISABLED=1`.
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
