# Release 0.70.1 — security fix (prepared 2026-12-18)

Status: **prepared locally, not committed to the remote and not deployed.** Production stays on
`0.70.0` (`a24a333`) until the maintainer authorises the push and deployment. The homepage
performance work is kept for a separate commit so this security release can ship on its own.

## Scope

- Fail-closed shared AI limiter (`lib/rate-limit.ts`): when Upstash is configured and fails,
  times out, returns an invalid response, or returns a refused reservation, `checkLimits` and
  `acquireConcurrencySlot` return `unavailable: true` and never use per-instance memory.
- Atomic Lua windows: each window reports its own `ok`; every window increments only if all
  pass. A rejected token window no longer reports the request as allowed.
- `POST /api/chat`: production (`VERCEL_ENV=production`) requires the shared store; an
  unavailable or unconfigured limiter returns `503` with `mode:"local"`, `fallback:"local"` and
  `retry-after`, without contacting the provider. The local UI answer is deterministic.
- Model fallback: every provider attempt (primary and each fallback after a model 404/400)
  reserves its own request and token budget before the call. A blocked fallback reservation
  stops the provider loop with the quota error.
- `GET /api/ai/health`: shared per-client limit of 10 requests/minute, fail-closed `503` when
  the shared store is unavailable or required but missing; the model list is cached 10 min and
  the provider is not contacted in those cases.
- Authentication check: the public API has no accounts and no inbound authentication. A
  client-supplied `Authorization` header is ignored; the Groq key is read only from the server
  environment. A regression test asserts that the upstream request uses the server key and that
  the client header never appears in the response.
- Concurrency slots: released on success, stream cancellation, quota failure and provider
  error; if the release call fails, the error is swallowed and the 45 s TTL clears the slot.
- Assistant fallback wording: when the question has no language clue (`other`), the local
  fallback now follows the interface language, so an English interface gets the English
  fallback text. The PT and EN fallback presentations are covered by Playwright tests.

## Validation

Measured on this machine against the local 0.70.1 production build on `127.0.0.1:3115` with
`AI_DISABLED=1`, `PLAYGROUND_NETWORK=off` and no Groq or Upstash credentials:

| Gate | Result |
| --- | --- |
| `tsc --noEmit` / `eslint .` | 0 errors |
| `vitest run` | **795/795** (104 files), 0 failures |
| `npm run build` | exit 0 |
| Playwright Chromium (production build) | **222 passed** (3.9 min) |
| Playwright Firefox (production build) | **209 passed + 13 skipped** (4.5 min) |
| Playwright WebKit (production build) | **209 passed + 13 skipped** (7.4 min) |
| Focused shared-limiter/chat/health tests | **57/57** (includes 16 shared-limiter tests) |

The 13 skips per non-Chromium engine are declared browser capabilities (View Transitions,
WebM recording, WebGL context-loss extension). WebKit is Playwright's build, not real Safari.

Isolated tests use a fake Upstash REST EVAL implementation and mocked provider `fetch`; no
real provider quota or Redis database was touched. Charges remain zero.

## Deploy checklist (after authorisation)

1. Push the security commit only (see the commit message footer); wait for the deployment.
2. Confirm `/settings` shows `0.70.1` and the new commit/build time.
3. Confirm `GET /api/chat` reports `store:"shared"` and the configured limits.
4. Confirm `GET /api/ai/health` returns `200` with `reachable:true` and
   `configuredModelServed:true`.
5. Ask one PT and one EN question; confirm the answer and provider headers.
6. In a browser, confirm the local fallback UI in PT and EN is unchanged when a limit is hit.
7. Rollback target remains `0.70.0` (`a24a333`) if any check fails.

This checklist was not executed: no push and no deployment were done.
