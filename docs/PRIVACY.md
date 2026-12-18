# Privacy policy — DevDocX

Last updated: 2026-12-18. This describes the software in this repository, not a hosted service
operated by someone else. A hosting operator must publish their own contact and retention terms.
In the public beta, the generative AI assistant is active with Groq and layered limits, so a
question you submit is sent to that provider. Rate-limit counters (with the client IP) are stored
in the shared Upstash Redis database active in Production. The network playground stays disabled
(`PLAYGROUND_NETWORK=off`). With `AI_DISABLED=1` the assistant does not call any provider.

## Summary

- No accounts, no advertising, no analytics, no telemetry, no cross-site tracking.
- Settings, favourites, progress, notes and drafts stay in your browser's `localStorage`.
- The only data sent to a server are the questions and profile fields you submit to the assistant,
  and only when an AI provider is configured (active in the public beta with Groq).
- Reference images loaded at `/design/reference` are decoded and measured in the browser. The file
  and its pixels are never uploaded or sent to any service; there is no upload endpoint.
- One cookie stores your language choice.
- The service worker caches pages and static assets in your browser so the catalogue can load
  offline.

## What is stored in your browser

| Data | Where | Purpose |
| --- | --- | --- |
| Theme, text size, transparency, motion, density | `localStorage` (`ddx-theme`, `ddx-preferences`, render-quality keys) | apply your interface choices |
| Onboarding answers and experience level | `localStorage` (`ddx-profile`) | choose the explanation level |
| Favourites, saved library items and gallery configurations | `localStorage` (`ddx-favorites`, `ddx-saved-v1`) | keep a local collection; `ddx-favorites` is migrated into `ddx-saved-v1` and kept |
| Trail and lab progress | `localStorage` (`ddx-trail-progress`) | resume a trail |
| Workspace projects and tasks | `localStorage` (`ddx-workspace-v1`) | local project notes |
| Assistant history | `localStorage` (`ddx-assistant-history`), only after you enable it | continue a conversation |
| Prompt drafts, signature presets, design workspace | `localStorage` | keep work in progress |
| Recent searches | `localStorage` (`ddx-recent-searches`) | command-palette suggestions |
| Reference image analysis | never stored or sent | decoded and measured in memory for the current page only |

There is no server-side profile and no synchronisation between devices. "Erase everything" in
Settings removes the known DevDocX keys; clearing site data in the browser removes all of them.

## Cookies

`ddx-locale` stores `pt` or `en` so the server can render the correct language on the first
request. It is not used for tracking. The assistant route reads a locale header, not a cookie.

## When an AI provider is enabled

If the operator sets `GROQ_API_KEY` or `AI_API_KEY`, the assistant sends the following to that
provider to generate an answer:

- the messages in the current request (up to 12, each up to 4,000 characters);
- the profile fields you chose: level (`guided`/`direct`), goal, free-only preference and up to six
  interest labels;
- the language;
- a system prompt containing the retrieved catalogue entries (public data).

It does **not** send your favourites, workspace, history or any other local data. History is sent
only if you enabled "store history" and the messages are part of the request you submit.

The provider's own retention, training and location terms apply. Those terms were not verified
here and can change; consult the provider before sending sensitive material. For Groq, see
<https://groq.com/privacy-policy/>. For a custom OpenAI-compatible endpoint, see that operator's
policy.

**Do not paste secrets, credentials or personal data into the assistant.** The application cannot
guarantee what a third-party model provider does with them.

Without a key, or with `AI_DISABLED=1`, the assistant makes no outbound request and answers with
local catalogue retrieval only. In the public beta the assistant is active with Groq; a question
is sent to the provider only when the visitor submits it in the assistant.

## Server-side data

The application has no database and writes no user records. In memory, the rate limiter holds:

- the client IP derived from `x-forwarded-for` or `x-real-ip`;
- a request count and a reset timestamp;
- a concurrency slot counter with a short expiry.

These entries expire with the fixed window (10 minutes for the short limit, 24 hours for the daily
limit, 45 seconds for a concurrency slot) and are lost on restart. They are not written to disk.
When the shared store is configured (active in the public beta Production through the Vercel
Marketplace Upstash variables `KV_REST_API_URL`/`KV_REST_API_TOKEN`; direct
`UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` are also accepted), the same client IP,
request/token counters and expiry are stored in that Upstash Redis database. When the store is
configured but unreachable or slow, the assistant serves the deterministic local fallback and
does not call the provider; counters stay in process memory only in local development without a
shared store. The hosting provider
may keep standard access logs (IP, path, user agent) under its own policy; this repository does
not control that retention.

## Third parties

| Party | When | Data |
| --- | --- | --- |
| AI provider (Groq or a configured OpenAI-compatible endpoint) | only when the assistant is used and a key is configured | the question, recent messages, profile fields and retrieved public catalogue text |
| Upstash Redis REST (shared limiter; active in public beta Production) | when the store is configured and `/api/chat` or `/api/ai/health` is used | client IP and rate-limit/token/concurrency counters with expiry |
| Hosting/CDN provider (Vercel) | every request | standard HTTP request data, plus firewall/bot signals, under its policy |

No analytics, advertising, social widgets, remote fonts or third-party scripts are loaded.

## Children

The catalogue is a developer tool, not directed at children. No age data is collected.

## Your controls

- Erase local data: Settings → "Erase everything", or clear site data.
- Export/import settings, favourites and workspace as local JSON files.
- Disable assistant history; it is off by default.
- Use the site without an AI provider: search, filters, labs, trails, prompts and exports are local.

## Changes

Material changes to this file must be recorded in `CHANGELOG.md`. A hosted deployment must also
provide a contact address for privacy requests; this repository does not contain one.
