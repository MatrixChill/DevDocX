# DevDocX

![DevDocX — open-source platform to discover, learn and create software](docs/readme/banner.png)

**Open-source platform to discover, learn and create software.**

[Português](README.md) · [English](README.en.md)

**Version 0.70.0 — public beta** · **Code licence:** MIT · **Languages:** Portuguese (PT-PT) / English · **Stack:** Next.js 16 · React 19 · TypeScript 5.9

> **Website (public beta):** https://devdocx-web.vercel.app

---

### CodeNexus

DevDocX was born from the motivation provided by the CodeNexus community and its development competition. The project was created with the goal of helping programmers, from beginners to professionals, discover tools, learn, experiment and turn ideas into real projects.

Community: https://discord.gg/ePtEsMMUd

> DevDocX is an independent open-source project. CodeNexus is the motivation and the community of origin; there is no official partnership, sponsorship or endorsement.

---

## Public beta

DevDocX is available as a **public beta** at https://devdocx-web.vercel.app. Anyone can use it without an account or sign-in.

**Feature status in this beta:**

- Generative AI assistant: **active** at `/assistant`, no account, with free-tier limits. Vercel Bot Protection and 8 requests/minute per IP; 4/10 min and 12/day per IP, 2 answers/minute and 75/day globally in the app (6,000 tokens/min and 160,000 tokens/day), shared Upstash counter; 2 concurrent streams; 600 tokens per answer. When a limit is reached, the API returns 429 with a clear message and the assistant keeps working with deterministic catalogue search. Without a key or with `AI_DISABLED=1`, it returns 503 and uses local mode. The Groq key exists only as a Vercel Production secret variable.
- Reference image analysis: **100% local** at `/design/reference`. The image is decoded and measured in the browser; the file and its pixels are never sent to any server.
- Network playground: **disabled** (`PLAYGROUND_NETWORK=off`); `POST /api/playground` returns `503 {"error":"network-disabled"}`. The code keeps an allow-list, resolved-IP validation, pinned connection (no second DNS lookup), no redirects and a byte cap for future controlled use.
- No telemetry, analytics, accounts or advertising.

**Suggested tester paths:**

1. `/` and global search (`Ctrl/⌘ K`) — search for "react", "tailwind", "ai".
2. `/resources/react` and `/resources/tailwind-css` — record, licence, price and platforms.
3. `/library` — components, effects, video, inspiration and 3D; pending preview states.
4. `/mixer` — compose a recipe and export HTML.
5. `/favorites` → create a Creative Board → export JSON/CSS/Markdown.
6. `/vision` — turn an idea into a plan and send it to `/workspace`.
7. `/effects` and `/security` — local demos and labs.
8. `/brands` — 445 local marks from open sets.
9. `/settings` — version, build and themes.
10. `/assistant` — ask in PT/EN about beginners, programming, design, defensive cybersecurity, APIs, skills and MCPs; confirm catalogue references and the local fallback when a limit is reached.
11. `/design/platforms` — 20 platform galleries with 60 original experiences; open an item, change colour/speed/density, save it, compose it in the Creative Mixer and export the prompt/tokens.
12. `/design/reference` — load a local image and see the measured palette, style estimate and real suggested components; send it to the Creative Mixer without leaving the browser.
13. `/ia` and `/security/ai` — AI Hub with local network-free demos and a defensive prompt-injection lab with fictional data.

**Report issues or suggestions:** use GitHub Issues (templates in `.github/ISSUE_TEMPLATE/`), in Portuguese or English. Include the URL, browser, steps and a screenshot if possible. Do not include personal data.

This beta collects feedback before any official competition submission.

---

## What is DevDocX

DevDocX brings together in one place what a developer usually searches for across dozens of tabs: a verified catalogue of tools, a universal library of visual experiences, creative studios, interactive labs, guided trails, prompts and a local workspace.

The goal is simple: **discover → experiment → learn → build**. Every record declares its source, price, licence and link verification state. What was not confirmed is shown as unconfirmed. There are no invented rankings, accounts, telemetry or advertising.

The app works without an API key. In the public beta, the generative AI assistant is active with free-tier limits (Groq) and keeps deterministic catalogue search as a fallback; locally, `AI_DISABLED=1` remains the safe default.

## Main features

| Area | What it does | Catalogue numbers |
| --- | --- | ---: |
| **Universal catalogue** | 1,131 unique resources (1,149 curated rows, 18 duplicate URLs dropped), each with its own page, stable URL, price, licence, platforms and verification state | 1,131 resources · 647 open source · 942 free to use |
| **Global search and exploration** | PT/EN intent search, synonyms, filters by category, price, licence, platform and comparison | `Ctrl/⌘ K` command palette |
| **Universal library** | Components, effects, video, inspiration and 3D assets with source, licence and preview mode | 736 entries: 466 components, 77 effects, 30 video, 96 inspiration, 67 3D |
| **Effect Atlas** | 45 effects with live self-hosted demos, real parameters, families, cost and reduced-motion fallback | 45 effects |
| **Creative Mixer** | Deterministic visual composition with scene, palette, material, typography and motion; standalone HTML export with the chosen values | 8 palettes · 18 materials · 13 textures · 12 type families · 24 motion presets |
| **Creative Boards** | Turns saved collections into a project plan with note, tags, full prompt, specification and JSON/CSS/tokens/Markdown export | Works with Saved, Design and Workspace |
| **Platform galleries** | 20 platforms with categories, search, customisation (colour, speed, density), individual dossiers, prompt/tokens export and an editable Mixer composition | 168 items · 60 original experiences · 40 dossiers |
| **Reference image analysis** | Reads an image only in the browser, measures the palette and metrics and suggests real styles, fonts, materials, effects and components; never uploads the file | 100% local · 8 test references |
| **AI Hub and AI security** | Platform profiles, local network-free demos, resource radar and a defensive prompt-injection simulator | OWASP Top 10 2026 · 3 scenarios · 9 challenges |
| **AI assistant** | Answers from real catalogue resources; without a provider it uses deterministic local search and says so clearly | Active in the beta with limits; server-only key |
| **Interactive labs** | Security labs, design studios, effect playground and experiences with fictional data and no local software execution | 13 security labs · 20 advanced demos |
| **Security** | Hub with areas, classified resources, trails, labs, defensive prompts and research cases without a download index | 20 areas · 79 resources · 13 labs · 14 prompts · 4 cases |
| **Project architect — Build My Vision** | Turns an idea into a verifiable plan with real catalogue sources, steps, acceptance criteria and a path to Workspace | Deterministic, no model calls |
| **Workspace** | Projects, tools, notes, tasks and local JSON/Markdown export and import | Stored in the browser only |
| **Systems and compatibility** | Declared view of operating systems, browser platforms and runtime environments, without confusing compatibility with testing | 8 declared targets |
| **Other catalogues** | Skills, MCPs, prompts, APIs, SDKs, services, communities, ideas, packages, repositories, documentation, feed, challenges and career | 289 skills · 47 MCPs · 103 prompts · 105 APIs · 73 SDKs · 60 services · 60 communities · 29 ideas · 61 packages · 30 repositories · 91 docs |
| **Styles and assets** | Typography, colour, icon, material, texture and video studios | 23 styles · 45,669 indexed icons (9 sets) · 16 WOFF2 (12 families) |
| **Platform** | PT-PT/EN, Matrix Dark/Light themes, graphics modes, reduced motion, PWA, mobile navigation and accessibility | No accounts, no telemetry |

## Authentic screenshots

Captures of the **public edition** of DevDocX 0.70.0, taken from the application itself with AI and the network playground disabled. They include no third-party website captures or repository cards; the visible brand marks are the 445 local marks from open licensed sets.

| Home (1440 px) | Universal library (1440 px) |
| --- | --- |
| ![DevDocX home page](docs/readme/screenshots/home-1440.jpg) | ![Universal library](docs/readme/screenshots/library-1440.jpg) |

| AI assistant — local mode (1440 px) | Creative Mixer (1440 px) |
| --- | --- |
| ![AI assistant in local search mode](docs/readme/screenshots/assistant-1440.jpg) | ![Creative Mixer](docs/readme/screenshots/mixer-1440.jpg) |

| Creative Board (1440 px) | Effect Atlas (1440 px) |
| --- | --- |
| ![Creative Board with a saved collection](docs/readme/screenshots/creative-board-1440.jpg) | ![Effect Atlas](docs/readme/screenshots/effects-1440.jpg) |

| Workspace (1440 px) | Mobile home (390 px) |
| --- | --- |
| ![Workspace](docs/readme/screenshots/workspace-1440.jpg) | ![Mobile home page](docs/readme/screenshots/home-390.jpg) |

| Mobile systems and compatibility (390 px) | Editorial selections (1440 px) |
| --- | --- |
| ![Mobile systems and compatibility](docs/readme/screenshots/systems-390.jpg) | ![Editorial selections](docs/readme/screenshots/collections-1440.jpg) |

## Creative Mixer

The **Creative Mixer** is a local visual composition studio. Pick a scene, palette, background, texture, material and typeface; the result updates live and every export saves exactly the chosen values.

- Deterministic composition: pure CSS, no graphics engine required for the main result.
- Standalone HTML export with the `--mx-*` styles and tokens used in the composition.
- Reduced motion and Essential mode stop animations while keeping the composition readable.
- Saved recipes work as items in Creative Boards and Workspace.

More: [`docs/CREATIVE-MIXER.md`](docs/CREATIVE-MIXER.md) (Portuguese).

## Creative Boards

A **Creative Board** starts from a **Saved** collection (`/favorites`). It gathers resources, effects, palettes, fonts, materials and recipes, with a project note and tags, and generates:

- a **full prompt** to build the idea;
- a **specification** with acceptance criteria and tests;
- **JSON**, **CSS**, **Tokens JSON** and **Markdown** exports;
- a direct path to **Build My Vision** and **Workspace**.

Everything stays in `localStorage`; there is no sync and nothing is sent to a server.

## AI assistant

The assistant is designed **not to invent**: it first retrieves real catalogue resources (local search + intents) and only then, if a server-side provider is configured, generates an answer grounded in that data. Without a key — or with `AI_DISABLED=1` — it answers in local search mode and states that limitation. In the public beta it is active with Groq and layered limits; see [`docs/AI-ASSISTANT.md`](docs/AI-ASSISTANT.md) (Portuguese).

- The key (`GROQ_API_KEY` or an OpenAI-compatible endpoint) exists on the server only and is never sent to the browser.
- It is never placed in `NEXT_PUBLIC_*` variables, committed files or logs.
- It cannot execute commands, install software or access arbitrary URLs.
- Layered limits: Vercel Bot Protection and WAF (8 requests/min per IP), atomic application limits per IP and global (4/10 min and 12/day per IP; 2/min and 75/day global; 6,000 tokens/min and 160,000 tokens/day; 2 concurrent streams; 600 tokens), a shared Upstash Redis REST counter and the Groq account limits (100 requests/day, 8,000 tokens/min, 200,000 tokens/day). Rejected requests do not consume quota; daily windows align with UTC midnight.

## Universal library

The library (`/library`) clearly separates **interactive demos** from **external references**: components, effects, video, inspiration and 3D, with source, licence and preview state.

- **119** interactive demos and **617** verified external references.
- **736** entries in total: 466 components, 77 effects, 30 video, 96 inspiration and 67 3D resources.
- In the public edition, third-party website captures **are not redistributed**: cards show an honest pending-preview state with the official link instead of an unauthorised image. Product marks (445 SVG) come from open sets with licences and attribution; see [Licences](#licences).

## Effect Atlas and interactive labs

The **Effect Atlas** (`/effects`) contains 45 effects with self-hosted demos, real parameters, technique, difficulty, cost and reduced-motion behaviour. It also includes:

- **Signature Lab** — 20 advanced demos (WebGL, Canvas and CSS) and presets.
- **Video Playground** — 24 motion presets with local PNG/WebM export where supported.
- **Design studios** — typography, colour, icons, materials, textures, components and recipes.
- **Security Labs** — 13 local labs with fictional data, bilingual diagrams and no offensive tools.
- **Prompt Studio** and glossary — 103 original prompts with variables, copy and export.

## Project architect — Build My Vision

**Build My Vision** (`/vision`) is a deterministic composer over the real catalogue. From an idea written in natural language it builds a plan with:

- real resources and sources supporting each decision;
- steps, tasks and acceptance criteria;
- links to effects, recipes, prompts and trails;
- a hand-off of the plan to **Workspace**.

It calls no models and invents no URLs: the plan comes from the application data.

## Workspace

**Workspace** (`/workspace`) keeps your projects **in this browser**: tools, libraries, skills, prompts, extensions, recipes, effects, tutorials, references, stacks, notes and tasks.

- Stored in `localStorage`, with no account and no server.
- Export to Markdown or JSON and import in another browser.
- A Build My Vision plan or a Creative Board can be saved as a project.

## Systems and compatibility

The `/systems` page shows each record's **declared** compatibility with operating systems, browser platforms and runtime environments. A marked cell means the record declares that target; it does not mean DevDocX executed the tool on that system.

## Technology

- **Next.js 16** (App Router) and **React 19.3**
- **TypeScript 5.9** strict (`strict` + `noUncheckedIndexedAccess`)
- **Tailwind CSS 4** with project tokens for the Matrix identity
- **Three.js** for 3D scenes; Canvas 2D, CSS and SVG for the other demos
- **Zod** for request validation; no database and no server sessions
- **Vitest 4**, **Playwright 1.65**, **ESLint 9**, **axe-core** and **Lighthouse** for quality
- Local icons from 9 Iconify sets; 16 WOFF2 files from 12 families served locally

## Local installation and run

Requirements: **Node.js 20.9+** (tested on Node 24 LTS), **npm 10+** with the included `package-lock.json`, and a modern browser. No database, account or API key is required.

```bash
git clone https://github.com/MatrixChill/DevDocX.git
cd DevDocX
npm ci
npm run dev          # http://127.0.0.1:3000
```

Local production build:

```bash
npm run build
npx next start --hostname 127.0.0.1 --port 3000
```

## Optional AI configuration

Configuration is server-side only, in `.env.local` (never committed):

```bash
cp .env.example .env.local
```

```dotenv
# Local safety: generative AI and network playground disabled by default
AI_DISABLED=1
PLAYGROUND_NETWORK=off

# Optional for local development with Groq:
# GROQ_API_KEY=...
# GROQ_MODEL=...
# GROQ_FALLBACK_MODEL=...
# AI_MAX_TOKENS=600
# OpenAI-compatible alternative: AI_API_KEY / AI_BASE_URL / AI_MODEL
# Shared counter (Upstash Redis REST, free plan without a card):
# UPSTASH_REDIS_REST_URL=...
# UPSTASH_REDIS_REST_TOKEN=...
# On Vercel Marketplace: KV_REST_API_URL / KV_REST_API_TOKEN (equivalent names)
```

- **Without a key** or with `AI_DISABLED=1`: the assistant answers with deterministic catalogue search and states that no provider is configured.
- **With a local key**: the key is read on the server only; never use `NEXT_PUBLIC_*`.
- **On Vercel (public beta)**: `AI_DISABLED=0` in Production, `GROQ_API_KEY` as a server-only secret, `AI_MAX_TOKENS=600`, `TRUST_PROXY=1` and `PLAYGROUND_NETWORK=off`. The Vercel Firewall sets Bot Protection to `Challenge` and has a 8 requests/60 s per-IP rule on `POST /api/chat`. The shared counter is active in Production via Upstash for Redis (Vercel Marketplace, free plan without a card, `KV_REST_API_URL`/`KV_REST_API_TOKEN`); cross-instance limits rely on it, Vercel and the Groq account. Limits and costs: [`docs/AI-ASSISTANT.md`](docs/AI-ASSISTANT.md) (Portuguese).

## Tests

```bash
npm run typecheck        # strict TypeScript
npm run lint             # ESLint
npm test                 # Vitest
npm run build            # production build
npm run test:e2e         # Playwright (chromium, firefox, webkit)
npm audit --audit-level=high
```

Measured results on this public variant:

| Gate | Result |
| --- | --- |
| `npx tsc --noEmit` | 0 errors |
| `npx eslint .` | 0 errors / 0 warnings |
| `npx vitest run` | **772/772** (103 files), 0 failures (2026-12-18) |
| `npm run build` | exit 0 (2026-12-18) |
| `npm audit --audit-level=high` | 0 vulnerabilities |
| Playwright (0.70.0 local production build) | **Chromium 220/220**; **Firefox 207 + 13 skipped**; **WebKit 207 + 13 skipped**, 0 failures (2026-12-18) |
| 0.69.0 development build | TypeScript, ESLint, Vitest 680/680, Playwright 3 engines, Lighthouse 99/95/91/99 (medians) — details in `docs/TESTING.md` |

E2E tests deterministically disable AI and the network playground. Live local validation of the AI (2026-12-16): 7/7 PT/EN questions, 429 with `retry-after`, 502 with the provider unavailable and a shared Upstash counter test; details in [`docs/AI-ASSISTANT.md`](docs/AI-ASSISTANT.md) (Portuguese). Production validation (2026-12-16, code `9d1dad3`): `GET /api/chat` reported `store:"shared"` and limits 75/6000/160000, real PT/EN answers returned 200 on `openai/gpt-oss-120b` with no key leak, a third request returned the app 429 (`retry-after: 54`) with deterministic fallback, Upstash counters were confirmed, and the 390 px mobile layout had no overflow; Bot Protection in `Challenge` mode and an 8/60 s WAF. Results, limits and what was not verified are in [`docs/TESTING.md`](docs/TESTING.md) (Portuguese).

## Security and privacy

- **No accounts, analytics, telemetry or advertising.** Preferences, saved items, progress and Workspace stay in `localStorage`.
- **AI assistant active in the public beta with layered limits**: Vercel Bot Protection in `Challenge` mode and 8 requests/minute per IP on `POST /api/chat`; 4/10 min and 12/day per IP, 2/min and 75/day globally, 6,000 tokens/min and 160,000 tokens/day, 2 concurrent streams and 600 tokens per answer (128–1200); history trimmed to 3000 chars; 30 s timeout. Shared Upstash for Redis counter active in Production (free plan, no card); rejected requests do not consume quota. The Groq free-tier limits (100 requests/day, 8,000 tokens/minute, 200,000 tokens/day) are the final cap with a safety margin. `AI_DISABLED=1` turns the AI off and returns 503 with local fallback.
- **Network playground disabled** (`PLAYGROUND_NETWORK=off`): `POST /api/playground` returns `503 {"error":"network-disabled"}`. The code keeps an allow-list, resolved-IP validation, pinned connection (no second DNS lookup), no redirects and a byte cap for future controlled use.
- **Keys on the server only**, never in `NEXT_PUBLIC_*`, the repository or logs.
- **Headers** set in `next.config.ts`: CSP, HSTS in production, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP/CORP.
- **Declared limits:** the CSP needs `'unsafe-inline'` for Next's bootstrap and runtime CSS variables; the per-IP WAF rule uses regional counters; outside Production (without the Upstash variables) counters are per process; the shared Upstash counter is active in Production; no independent security audit was performed.
- **Third-party content:** the 445 local brand marks come from open licensed sets (texts in `licenses/brands/`); website captures and repository cards are excluded from this public edition. See [`docs/ASSET-PROVENANCE.md`](docs/ASSET-PROVENANCE.md) (Portuguese).

Responsible disclosure: [`SECURITY.md`](SECURITY.md). Review and limits: [`docs/SECURITY-AUDIT.md`](docs/SECURITY-AUDIT.md) and [`docs/SECURITY-DEPLOYMENT.md`](docs/SECURITY-DEPLOYMENT.md) (Portuguese).

## Licences

- **DevDocX own code:** MIT — see [`LICENSE`](LICENSE).
- **Catalogue metadata written by DevDocX:** CC BY 4.0, attributed to “DevDocX contributors”.
- **Fonts:** SIL Open Font License 1.1; texts included in `public/fonts/licenses/`.
- **Icons:** 9 Iconify sets under ISC/MIT/Apache-2.0/CC0-1.0; texts in `licenses/icons/` and attribution in [`docs/THIRD-PARTY-LICENSES.md`](docs/THIRD-PARTY-LICENSES.md).
- **Brand marks:** 445 local SVG marks from SVG Logos (246, CC0-1.0), Simple Icons (158, CC0-1.0), Devicon (40, MIT) and React Bits (1, MIT + Commons Clause); texts in `licenses/brands/`. The marks remain trademarks of their owners and are not covered by the DevDocX MIT licence.
- **Third-party content not included:** third-party website captures, repository OpenGraph cards and marks outside the open sets listed above. The DevDocX MIT licence **does not** apply to third-party content or trademarks.
- **Attribution and dependencies:** [`NOTICE.md`](NOTICE.md) and [`docs/THIRD-PARTY-LICENSES.md`](docs/THIRD-PARTY-LICENSES.md).

## Credits

- **CodeNexus community** — original motivation and starting point of this project: https://discord.gg/ePtEsMMUd. No official partnership.
- **Open-source projects and authors of the listed tools** — each record links to the official site and declares the known licence; DevDocX does not redistribute their files without a licence.
- **Iconify and the authors of the 9 icon sets** — Lucide, Phosphor, Tabler Icons, Iconoir, Heroicons, Material Symbols, Remix Icon, Bootstrap Icons and Simple Icons.
- **SVG Logos, Simple Icons, Devicon and React Bits** — authors of the brand-mark sets; licence texts in `licenses/brands/`.
- **Google Fonts and the authors of the type families** — Bungee, Caveat, DM Sans, Fraunces, Instrument Serif, Inter, JetBrains Mono, Newsreader, Orbitron, Oxanium, Roboto Flex and Space Grotesk.
- **Next.js, React, Tailwind CSS, Three.js, Zod, Vitest, Playwright, ESLint and other dependencies** — see `docs/THIRD-PARTY-LICENSES.md`.

## Known limitations

- **Marks, captures and cards:** the 445 local brand marks come from open licensed sets and remain trademarks of their owners. Third-party website captures and repository cards are not redistributed; official links and honest pending-preview states are used instead. The local development copy keeps the remaining assets for internal work and is not part of this export.
- **Library previews** may appear as pending when no authorised self-hosted demo exists.
- **Generative AI active in the public beta with free-tier limits**; without a key or with `AI_DISABLED=1` it uses deterministic local search; studios, labs and exports work without network access.
- **No accounts or sync**: local data does not move to another device except through manual export/import. Data saved by 0.69.0 (`ddx-saved-v1`, `ddx-favorites`, Workspace and recipes) loads without loss; `ddx-favorites` is migrated into `ddx-saved-v1` while the old key is kept.
- **CSP with `'unsafe-inline'`**; the per-IP WAF rule uses regional counters. On Vercel the AI has Bot Protection/WAF and the shared Upstash counter active in Production; in environments without Upstash the counters are per instance.
- **Test and environment coverage**: Playwright covers Chromium, Firefox and WebKit (WebKit is not Safari); real Safari, Edge, iOS, physical GPU, physical phone and screen readers were not tested. The 0.69.0 reference build was validated locally; the Vercel environment will be validated after the preview deployment.
- **Link verification** confirms HTTP reachability; it does not replace a legal audit and does not guarantee that a product still does what its description says.

## Project structure

```text
app/                 App Router routes (catalogue, library, design, effects, workspace, APIs)
components/          shell, filters, studios, labs, creative canvases, UI
lib/                 catalogue, search, recommendations, security, creative data, i18n, local state
lib/data/            curated rows + generated verification.json
scripts/             link verification, catalogue, audits and build-info
tests/               Vitest suites
e2e/                 Playwright suites
docs/                architecture, catalogue, testing, security, privacy, licences
public/              fonts, icons, posters and own materials; licence texts included
licenses/            icon set licences
```

## Documentation

- [`docs/INSTALL.md`](docs/INSTALL.md) — clean install, configuration and build
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — architecture and data flow
- [`docs/CATALOG.md`](docs/CATALOG.md) — catalogue schema and how to add resources
- [`docs/FEATURES.md`](docs/FEATURES.md) — features and honest state
- [`docs/TESTING.md`](docs/TESTING.md) — measured results and limits
- [`docs/RELEASE-0.70.md`](docs/RELEASE-0.70.md) — 0.70.0 release preparation, validation, deployment and rollback (Portuguese)
- [`docs/SECURITY-AUDIT.md`](docs/SECURITY-AUDIT.md) — security review and residual risks
- [`docs/SECURITY-DEPLOYMENT.md`](docs/SECURITY-DEPLOYMENT.md) — deployment shapes and controls
- [`docs/PRIVACY.md`](docs/PRIVACY.md) — local data, cookies and AI requests
- [`docs/ASSET-PROVENANCE.md`](docs/ASSET-PROVENANCE.md) — visual asset provenance and decision
- [`docs/THIRD-PARTY-LICENSES.md`](docs/THIRD-PARTY-LICENSES.md) — dependency and content licences
- [`docs/HOSTING.md`](docs/HOSTING.md) — hosting notes and Vercel
- [`docs/GITHUB-DESCRIPTION.md`](docs/GITHUB-DESCRIPTION.md) — GitHub description, topics and homepage
- [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`AGENTS.md`](AGENTS.md) — how to contribute
- [`SECURITY.md`](SECURITY.md) — security policy

## Licence

Code under the MIT licence (`LICENSE`). Catalogue metadata under CC BY 4.0. Third-party content keeps its own licences and is not covered by the DevDocX licence.
