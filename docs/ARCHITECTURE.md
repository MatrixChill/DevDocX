# Architecture

## Shape

```
Browser ──► App Router (RSC by default)
              ├── static routes (catalogue, design, skills, packs, docs, toolbox, lab)
              ├── /explore (dynamic; URL is the state machine)
              └── /api/search · /api/resources · /api/chat
                        │
                        ├── lib/catalog.ts   (single in-memory catalogue, built once per process)
                        └── lib/data/*.ts    (versioned rows + generated verification.json)
```

There is no database in 0.1.0. The catalogue is code: reviewable in pull requests, diffable,
type-checked and available offline. Dynamic features that need persistence (favourites, saved
views) stay in `localStorage`; the AI route is stateless.

## Decisions

| # | Decision | Why | Trade-off |
| --- | --- | --- | --- |
| 1 | Versioned TS catalogue instead of Postgres | zero operational cost, deterministic builds, reviewable data, works offline; thousands of rows fit in memory | writes require a deploy; no per-user moderation queue yet |
| 2 | Derived slugs and relations in `lib/catalog.ts` | one source of truth; pages and API cannot disagree | slug changes need redirects |
| 3 | Verification is data (`verification.json`) | the UI cannot claim more than the checker observed | bot-blocked sites stay "needs review" |
| 4 | URL is the filter state | shareable, back/forward-safe, no store | `/explore` is dynamic (search params) |
| 5 | Search implemented in-house | no hosted search dependency, PT/EN synonyms, predictable ranking, testable | no fuzzy typo tolerance beyond normalisation |
| 6 | AI key server-only, retrieval pre-computed | no secret in the client, no tool-calling that could reach the network, bounded history and output | the model cannot browse live pages |
| 7 | Layered AI limits: shared Upstash (Vercel Marketplace in Production) + Vercel WAF/Bot Protection + provider caps | shared counters across instances and edge/provider caps; zero paid infrastructure | if the configured shared store is unreachable or slow the assistant fails closed to the local deterministic fallback; in Vercel Production the shared store is required; WAF counters are regional |
| 8 | Client-side tools for sensitive input (JWT, hashes, regex) | tokens never leave the browser | no server-side batch processing |
| 9 | PWA now, Tauri later | installable without a native toolchain | the web app cannot install software |
| 10 | Personalisation in `localStorage` (`ddx-profile`) | no account required, nothing leaves the browser, works offline | per-device; clearing storage resets it |
| 11 | Level is a presentation axis, not a data filter | the same catalogue stays authoritative; only explanation density changes | guided mode cannot know the reader's real experience |
| 12 | Trails are code with slug references | ordering survives catalogue edits and is test-validated | adding a trail requires a deploy |

## Boundaries

- **Data** (`lib/data`, `lib/types.ts`, `lib/taxonomy.ts`): pure values, no React, no fetch.
- **Domain** (`lib/catalog.ts`, `lib/search.ts`, `lib/query.ts`, `lib/stack-builder.ts`): pure
  functions over data, unit-tested in `tests/`.
- **Interface** (`app/`, `components/`): rendering and interaction only.
- **Edge** (`app/api/*`, `scripts/*`): validation, limits, outbound requests.

Dependencies point inward only: components import domain, domain never imports components.

## Personalisation and learning

`lib/profile.ts` holds a tiny store read through `useSyncExternalStore` with an `"ssr"` server
snapshot, so the server never guesses and hydration is quiet. It exposes:

- `level` (`guided` | `direct`) → written to `<html data-level>` by an inline script before paint,
  then toggled through CSS (`.level-guided-only` / `.level-direct-only`).
- `goal`, `interests`, `freeOnly` → consumed by deterministic recommendation helpers.

`lib/trails.ts` defines guided paths. Steps reference resource slugs only; `tests/trails.test.ts`
fails if a slug disappears. The trail page resolves them against the catalogue at build time.
`lib/trail-notes.ts` adds the teaching layer (prerequisites, exercise, pitfalls) and is checked by
`tests/trail-notes.test.ts`. `lib/progress.ts` stores completed steps per trail in `localStorage`
through the same `useSyncExternalStore` pattern; nothing is sent to a server.

## Visual system

| Layer | Where | Notes |
| --- | --- | --- |
| Atmosphere | `components/atmosphere.tsx` + CSS | two slow orbs, grid, grain; fixed and behind content |
| Glass | `components/glass.tsx`, `LiquidDefs` | tinted body + SVG-displaced rim + pointer specular; three tiers |
| Orbit core | `components/orbit-core.tsx` | CSS 3D planes, pointer parallax, static under reduced effects |
| Glossary | `lib/glossary.ts`, `components/gloss.tsx` | keyboard-accessible definitions, no hover-only content |
| Effects policy | `lib/effects.ts` + pre-paint script | `prefers-reduced-motion` by default, overridable and persisted |
| Digital rain | `components/digital-rain.tsx` + `.hero-rain` | canvas confined to the hero, ~22 fps, DPR ≤ 1.5, paused off-screen/hidden, not mounted under reduced effects |

The rain is decorative only: `aria-hidden`, no hit testing, no text it could obscure without the
hero gradient behind the copy. It is a canvas rather than WebGL because the effect is 2D glyphs and
the cost must stay negligible on modest laptops.

## Prompt library

`lib/prompts.ts` is data, not generated text: 63 prompts with typed variables, categories, compatible
agents and recommended skills. `tests/prompts.test.ts` enforces unique slugs and that the declared
variables exactly match the `{{placeholders}}` in each template. `fillPrompt` is a pure replace, so
the preview in `components/prompt-runner.tsx` updates without a network call. The Prompt Studio
composes a template plus project facts with the same deterministic rules; drafts live in
`localStorage` (`ddx-prompt-drafts`). No prompt text or project detail is sent to a model by these
routes — the assistant is a separate, explicit action.

## Nexus hero and rendering tiers

`lib/nexus.ts` builds the hero from eight catalogue slugs and refuses to render a pick that does not
resolve. Edges are derived, never authored for the picture: two entries are linked when they appear
in the same ordered trail (`lib/trails.ts`) or when they share a catalogue category. A hovered node
lights only its own edges and the HUD repeats the trail name, so the visual claim is auditable.

`components/nexus/nexus-hero.tsx` renders real `<Link>` elements around a `[ / ]` monogram. Each
node carries a `--z` used for scale, opacity and parallax; a single rAF loop smooths the pointer and
writes transforms, and a 2D canvas draws the beams, flowing dots and a particle constellation that
is pushed away by the pointer. It pauses off-screen and on hidden tabs and stops writing transforms
when the visitor prefers reduced motion.

`components/nexus/nebula.tsx` is the only WebGL context in the app: one fullscreen triangle, a
domain-warped fbm shader, 24 fps, DPR 1, removed on `webglcontextlost` and mounted only at the
`full` tier. The tiers live in `lib/preferences.ts` (`full`, `balanced`, `reduced`, `off`) and are
applied as `data-quality` before paint; `reduced`/`off` also set `data-effects` for older CSS. One
store feeds the settings page, the header control and every canvas, because two independent effect
stores eventually disagree.

## Type scale and display preferences

Every text size in `app/` and `components/` is written as `text-[calc(<n>px*var(--ts))]`, and
`--ts` scales type only, never spacing.
`--ts` is set on `<html>` by `lib/preferences.ts` (normal 1, comfortable 1.08, large 1.16). Only
type scales; spacing utilities stay in `rem`/px, so a larger mode cannot push chrome into overlap.
The semantic roles (`.t-hero`, `.t-page`, `.t-section`, `.t-card`, `.t-body`, `.t-small`,
`.t-label`) multiply the same token, and `preferencesScript` applies all three preferences before
paint to avoid a flash.

Two independent alternatives live in the same store: `data-transparency="reduced"` makes every
glass surface opaque and drops masks/filters; `data-focus="on"` removes atmosphere, rain and
entrance animations. Neither hides a feature — only decoration. Beginner progress has its own
store (`lib/start-progress.ts`), like favourites and trails, and never reaches a server.

The rim refraction uses `feTurbulence` + `feDisplacementMap` on the highlight layer only. Backdrop
blur stays a plain `backdrop-filter` so text is never optically distorted. Where SVG filters or
`backdrop-filter` are unsupported, the surface keeps its translucent background and border, so
legibility never depends on the effect.

## AI route

1. Validate the body with Zod (`messages` ≤ 12, ≤ 4000 chars, roles, optional profile fields)
   before spending limits.
2. Apply limits: shared Upstash Redis REST store when configured (active in Production),
   otherwise in-memory. Atomic check-first windows per IP: 4/10 min and 12/day; global: 2/min and
   75/day; token budgets: 6,000/min and 160,000/day reserved per request; 2 concurrent streams,
   released on stream end, cancel or error (a failed release expires with the 45 s TTL). Each
   model fallback attempt reserves its own request and token budget before any provider call.
   Rejected requests do not consume quota. Reject early
   with `429`, clear PT/EN message, `retry-after` and `mode:"local"`. At the edge, Vercel Bot
   Protection and an 8 requests/60 s per-IP WAF rule protect `POST /api/chat`.
3. Retrieve up to 5 catalogue resources plus the universal block and one deterministic alternative
   with the local search engine and inject them as *data* in the system prompt, plus the visitor's
   local profile as a tone/level instruction. Trim the history to 3000 characters.
4. Stream from Groq (`openai/gpt-oss-120b`, falling back to `openai/gpt-oss-20b`) with a 30 s
   timeout and `max_tokens` default 600 (128–1200). Only model-unavailable (`404`/`400`
   mentioning the model) errors retry the next model; auth, rate limits and 5xx do not. A 429
   recognizes daily quota via `x-ratelimit-remaining-requests: 0` or `retry-after > 300`.
5. Abort the upstream request when the client disconnects (`ReadableStream.cancel`); provider
   error or timeout returns `502 {"error":"unreachable","mode":"local"}`.
6. If no key is configured or `AI_DISABLED=1`, return `503` with a machine-readable code and
   no provider call. The UI offers local search; `GET /api/chat` exposes limits and store mode.

`llama-3.3-70b-versatile` was retired for free/developer tiers on 2026-08-16. A configured retired
ID is mapped to the documented replacement; `/api/chat` reports the model actually used in
`x-devdocx-model` and the deprecation status in its health payload.

The model cannot execute commands, fetch URLs, install packages or change permissions. There is no
tool loop.

## Growth path

- Thousands of rows: split datasets by group (already the case), keep the build in memory, add
  pagination at the API layer (already capped).
- Accounts/collections: add Postgres (or Drizzle + SQLite for self-hosting) behind the same domain
  interfaces; authorisation tests must exist before the first private write.
- Desktop: Tauri shell reusing the same catalogue, with explicit review UI before any package
  manager action (WinGet first).
- Local AI: the chat route already speaks an OpenAI-compatible protocol, so a local server can be
  selected with `AI_BASE_URL`.
