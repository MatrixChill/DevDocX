# Features and honest state — 0.70.1 public edition

Counts below are derived from the catalogue modules (`lib/stats.ts` / `scripts/catalog-stats.mjs`)
on 2026-12-15; the 0.70.0 rows were checked against the modules and tests on 2026-12-18 and the 0.70.1 security changes are covered in `docs/TESTING.md`. They come from the data in this tree, not from older notes.

## Catalogue and discovery

| Area | State | Scale |
| --- | --- | --- |
| Universal catalogue | implemented, typed, unit-tested | **1,131 unique resources** (1,149 raw rows, 18 duplicate URLs skipped), 647 open source, 942 free to use |
| Resource pages | implemented | stable slug page per resource, JSON-LD, official links, metadata, verification state |
| Search and command palette | implemented, unit-tested | PT/EN synonyms, intent expansion, filters by price, licence, platform, tag and compatibility |
| Editorial selections | implemented | criteria and rationale shown per pick; `/collections` |
| Favourites, compare, stack builder, packs | implemented | local-only; up to 4 in compare |
| Link verification | implemented, pipeline executed | `lib/data/verification.json`; ok, redirect, restricted, TLS and network failure are distinct |

## Catalogue breadth (from `STATS`)

| Domain | Entries |
| --- | ---: |
| Developer tools | 738 |
| Skills / agents | 289 |
| APIs | 105 |
| Prompts | 103 |
| Documentation | 91 |
| SDKs | 73 |
| Packages | 61 |
| Services | 60 |
| Communities | 60 |
| MCPs | 47 |
| Effects | 45 |
| Repositories | 30 |
| Ideas | 29 |
| Motion presets | 24 |
| Feed items / sources | 24 / 12 |
| Styles | 23 |
| Materials | 18 |
| Career | 15 |
| Textures | 13 |
| Challenges | 12 |
| Typefaces / palettes | 12 / 8 |
| Icon index | 45,669 icons across 9 sets |
| Fonts | 16 WOFF2 files, 12 families |

## Universal library

| Area | State | Scale |
| --- | --- | --- |
| Library total | implemented | **736 entries**: 119 interactive demos, 617 verified external references; 466 components, 77 effects, 30 video, 96 inspiration, 67 3D |
| Previews in the public edition | implemented, policy | third-party website captures are **not redistributed**; cards show an honest pending-preview state with the official link |
| Brand marks in the public edition | implemented | 445 local SVG marks from open sets with declared licences (SVG Logos 246 CC0-1.0, Simple Icons 158 CC0-1.0, Devicon 40 MIT, React Bits 1 MIT + Commons Clause); texts in `licenses/brands/`; monograms for the rest; marks remain trademarks (`/brands` explains the policy) |
| Repository cards in the public edition | implemented, policy | OpenGraph images excluded; cards show name, description and official link |

## Creative and media

| Area | State | Scale |
| --- | --- | --- |
| Effect Atlas | implemented | **45 effects** with self-hosted live demos, families, cost and reduced-motion fallback |
| Signature Lab | implemented | 20 advanced demos (WebGL, Canvas, CSS) and presets |
| Video Playground | implemented | 24 motion presets, local PNG/WebM export where supported |
| Creative Mixer | implemented | scene, palette, material, typography and motion; deterministic CSS/HTML export with `--mx-*` tokens |
| Creative Boards | implemented | saved collections with note, tags, full prompt, spec and JSON/CSS/tokens/Markdown export; hand-off to Build My Vision / Workspace |
| Prompt Studio and glossary | implemented | 103 original prompts with variables, copy, export and local studio |
| Platform galleries | implemented, typed, unit-tested and E2E-tested | **20 platforms**, **168 items** (108 components + 60 original experiences, 3 per platform), **60 unique engines**, categories, search, accent/speed/density controls, deep links `?item=<id>`, save in `ddx-saved-v1`, Creative Boards, Mixer, Workspace, prompt/tokens export |
| Platform and style dossiers | implemented, audited | **40 individual dossiers** (advantages, limitations, use cases, alternatives, examples); audit script `scripts/audit-dossiers.ts` with 0 problems |
| Reference image analysis | implemented, local-only, E2E-tested | `/design/reference`: measured palette and metrics from pixels, 8 reference fixtures classified correctly, estimates for style/fonts/materials/effects/components, CSS/prompt copy, live demo links, editable Mixer recipe; no upload and no network request with image bytes |
| AI Hub and AI Security Lab | implemented, local-only demos | `/ia`: AI platform profiles, demos that call no model, resource radar; `/security/ai`: OWASP Top 10 2026, 3 scenarios and 9 progressive defensive challenges with `.invalid` data |

## Security hub

| Area | State | Scale |
| --- | --- | --- |
| Security taxonomy | implemented | **20 areas**, 79 classified resources |
| Security trails | implemented, locally progressive | 12 beginner-to-advanced trails with exercises and self-assessment |
| Security Lab | implemented, local-only | **13 labs**, fictional data, bilingual diagrams, no offensive tools |
| Security prompts | implemented, bilingual | **14 prompts** with scope and stop conditions |
| Research cases | editorial only | 4 cases, no download or circumvention links |

## Assistant

| Area | State |
| --- | --- |
| Retrieval | local BM25 + intents + domain hints; no embedding service |
| Security rule | threat-analysis references are excluded from recommendations and beginner rankings; tested |
| Structured answers | recommendation, why, steps, parameters, verification, limits |
| No provider / `AI_DISABLED=1` | deterministic catalogue-search fallback; no invented answer; `AI_DISABLED=1` returns 503 without calling the provider |
| History | opt-in, local only; trimmed to 3000 characters in chat requests |
| Public beta (active) | Groq `openai/gpt-oss-120b` + fallback `openai/gpt-oss-20b`; 7 PT/EN scenarios validated locally; clear 429/502 fallback messages; gallery and experience items are part of the assistant context and deep links |
| Provider control | `AI_DISABLED` as emergency off switch; server-only keys; never in `NEXT_PUBLIC_*` |
| Abuse limits | Vercel Bot Protection `Challenge`; Vercel WAF 8 requests/60 s per IP on `POST /api/chat`; atomic app limits 4/10 min and 12/day per IP, 2/min and 75/day global, 6,000 tokens/min and 160,000 tokens/day, 2 concurrent streams; 600 output tokens (128–1200); shared Upstash Redis REST counters active in Production; Groq free-tier caps 100 RPD / 8,000 TPM / 200,000 TPD with safety margin |

## Project architect and Workspace

| Area | State |
| --- | --- |
| Build My Vision (`/vision`) | deterministic plan from a natural-language idea with real catalogue sources, steps and acceptance criteria; stores nothing remotely |
| Build project (`/build`) | guided project creation from idea to Workspace |
| Workspace | local projects, tools, notes, tasks; Markdown/JSON export and import; no accounts or sync |

## Platform

| Area | State |
| --- | --- |
| Themes | Matrix Dark and Light, ink/paper variants, text-size and transparency controls |
| Motion | quality tiers, reduced-motion support, Matrix rain and particles switch off together |
| Internationalisation | PT-PT default, EN edition; rendered-route audit for key routes |
| PWA | manifest, icons, production service worker; no offline write promises |
| Accessibility | axe audit on public routes; WCAG A/AA targets; no screen-reader validation |
| Data portability | local JSON export/import for settings, favourites, saved items and workspace; 0.69.0 saved files and local state remain compatible; `ddx-favorites` migrates into `ddx-saved-v1` without deleting the old key |
| Standalone exports | Creative Mixer HTML is a self-contained file (inline CSS, no script, no external request); gallery prompt/tokens export and reference-image prompt/CSS work outside DevDocX |
| Privacy | no accounts, no analytics, no remote fonts; see `docs/PRIVACY.md` |
| Systems and compatibility | `/systems` shows declared OS, browser-platform and runtime targets; declared is not tested |

## Known limitations

- Link verification confirms reachability, not that a product still does what the summary says.
- Some resources are deliberately marked for review: restricted bot access, TLS chains the
  local store cannot validate, or an unverified licence.
- Public edition: third-party brand marks, website captures and repository cards are excluded.
- In the public beta, the AI provider path is active behind Vercel Bot Protection/WAF,
  application limits and shared Upstash counters (active in Production); the quality report
  remains part of the development seed, not this public repository.
- CSP still needs `'unsafe-inline'`; the shared Upstash counter is active in Production (other
  environments fall back to per-instance memory), and WAF counters are regional.
- WebKit in Playwright is not Safari; no physical phone, physical GPU or screen-reader review.
- The dedicated rigid-body physics demo is not implemented; spring/magnetic interactions and
  fluid motion are.
