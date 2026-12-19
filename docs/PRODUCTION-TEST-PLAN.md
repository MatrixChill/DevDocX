# Controlled real Groq + Upstash test plan (not executed)

Status: **prepared only — no real provider or Redis request was made.** Existing automated
tests use a fake Upstash REST EVAL store and mocked provider responses. This plan needs
explicit authorization before execution because it uses real Groq quota and the Production
Upstash database.

## Why these tests exist

The local suite proves the fail-closed logic with fakes. It cannot prove that the deployed
Production environment has the right variable names, that Groq serves the configured model,
that Upstash receives the same counters in the deployed region, or that the Vercel edge keeps
per-IP headers trustworthy. These tests validate those integration points once, with minimal
quota use and zero spending.

## Scope and safety limits

- Target: the unique Production deployment URL created with `--skip-domain` (alias held
  back), or the Production domain only after the owner confirms it. Never test on Preview
  with copied Production secrets.
- Zero-cost policy: Hobby plan, no card, Groq free tier, Upstash free tier. Expected maximum
  in this plan: **5 accepted chat requests** and **1 health request**, well below the 75/day
  global and 12/day per-IP application limits and below the documented Groq free-tier caps.
- Keep `AI_MAX_TOKENS=600`, `AI_DISABLED=0` only for the authorized window,
  `PLAYGROUND_NETWORK=off`, `TRUST_PROXY=1`.
- Do not print, log or paste `GROQ_API_KEY`, Upstash URL/token, cookies or full upstream
  headers. Read only variable names with `vercel env ls`; never read values.
- Do not change Production environment or firewall rules during the run. Restore
  `AI_DISABLED=1` if any abort condition below is met.

## Preconditions and evidence to capture first

1. Owner authorization for real Groq/Upstash quota use and for the target deployment URL.
2. Read the current Production deployment ID and commit (rollback reference).
3. Confirm variable **names** in Production only; confirm Preview has no provider/Redis vars.
4. Read-only Upstash baseline: use the existing REST endpoint with the Production pair from a
   temporary local shell, without echoing values. Record only the counter names/values used
   by `lib/rate-limit.ts` (global request minute/day, per-IP request 10 min/day, token minute/
   day, in-flight count). Delete any temporary file immediately after use.
5. Confirm the deployment returns security headers and `GET /api/playground` returns 503
   `network-disabled`.

## Test sequence

All requests must be sent from the same controlled test client so per-IP keys are stable.
Save status, response headers and response body summaries to a temporary file outside the
repository; redact any key-shaped strings before reporting.

1. **Configuration read-only check:** `GET /api/chat` → 200, `configured:true`,
   `store:"shared"`, expected limits (4/10 min, 12/day per IP; 2/min, 75/day global;
   6 000 tokens/min, 160 000 tokens/day). No provider call.
2. **Health check:** `GET /api/ai/health` → 200, `configured:true`, `reachable:true`,
   `configuredModelServed:true`; model list cached 10 minutes. This request counts against
   the health shared limit (10/min), not the chat quota.
3. **Two real answers:** one PT question and one EN question via `POST /api/chat` with a
   same-origin browser-style request body and history within the 3 000-character trim.
   Confirm 200, streaming/model headers, expected model (`openai/gpt-oss-120b` unless
   configured otherwise), no server key or Redis credential in body/headers, and that the
   answer is sourced (not a fabricated claim). Expected Upstash change: +2 requests, +2
   per-IP counters, reserved tokens increase, in-flight returns to 0.
4. **Per-IP/global boundary without extra provider calls:** send requests 3 and 4 from the
   same client; they must pass (application per-minute global limit is 2, so wait for the
   minute window to roll over before each accepted request if needed). Send request 5 inside
   the same 10-minute window after the per-IP quota or a global window is exhausted; expect
   `429` with `retry-after`, `mode:"local"` and no provider call. Verify the rejected request
   does **not** increment request/token counters and in-flight is 0. Stop at 4 accepted
   requests if the per-IP window is already exhausted.
5. **Concurrency (only if authorised and within quota):** start two streams at the same time
   and confirm both are accepted; start a third while both are open and confirm the busy
   response does not call the provider. After all streams end or are cancelled, verify both
   slots are released and in-flight is 0 without waiting for the 45 s TTL.
6. **Provider failure path (without changing Production config):** rely on the existing
   mocked tests for 502/provider failure unless the owner authorises a separate temporary
   deployment with an invalid provider key. Do not break the live key to test this.
7. **Redis fail-closed (without changing Production config):** rely on the existing mocked
   tests for timeout/invalid/refused responses. If a real outage test is required, create a
   separate temporary Vercel deployment with deliberately invalid `UPSTASH_REDIS_REST_URL`
   variables after explicit authorization; confirm `503` with `mode:"local"` and no Groq
   call, then delete the temporary deployment. Never point Production at an invalid store.
8. **Edge controls:** verify Bot Protection (`Challenge`) and the 8 requests/60 s per-IP WAF
   rule in the Vercel Firewall dashboard/live logs (or with a non-mutating rule check). Do
   not brute-force `POST /api/chat`; the application global limit and provider quota are
   shared. Confirm `x-forwarded-for` is supplied by Vercel and `TRUST_PROXY=1` is set.
9. **Secret hygiene:** inspect built client JS chunks and served headers for `gsk_`,
   `UPSTASH`, `KV_REST_API`, `GROQ_API_KEY` values; expect none. Confirm response bodies do
   not echo the client `Authorization` header.

## Expected results and cleanup

- Every accepted request returns 200 with the expected model; every limited request returns
  429 with `retry-after` and `mode:"local"`; rejected requests do not consume quota.
- `GET /api/ai/health` reports reachable/served; `/api/playground` remains disabled.
- Upstash counters match accepted requests/tokens and in-flight returns to 0. Record final
  counters and the exact number of Groq requests/tokens consumed.
- Remove temporary shell files and logs outside the repository; report only redacted values.

## Abort conditions

Stop immediately and do not continue if any of these occur:

- A provider key, Upstash token or full upstream authorization header appears in any response,
  browser chunk, log or report.
- Unexpected 5xx responses from `/api/chat`, provider/model mismatch, or an answer that does
  not match the request.
- Counters increment on a rejected request, in-flight stays above 0 after streams end, or the
  shared store shows unexpected data.
- Quota use exceeds the agreed budget (maximum 5 accepted chat requests / 1 health request).
- Any unexpected Vercel cost, plan change or dashboard warning.

Emergency stop: set `AI_DISABLED=1` in Production (needs authorization) or roll back to the
previous deployment. The deterministic local assistant remains available.

## What this plan does not prove

- Penetration-test resistance against a determined distributed attacker or volumetric abuse.
- Behaviour of real Safari/Firefox/WebKit, physical mobile devices or real screen readers.
- Upstash failover in every network shape; only the explicit outage test above would cover a
  deployed misconfiguration.
