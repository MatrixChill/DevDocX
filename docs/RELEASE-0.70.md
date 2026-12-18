# Release 0.70.0 — validation, deployment and rollback

Prepared on 2026-12-18 from the 0.69.0 public beta. No push, deployment or domain change was
made during preparation. The local release commit is prepared on `main`; push and deployment await the
owner's authorisation.

## What changes

- Platform galleries (`/design/platforms`, `/design/platforms/<slug>`): 20 platforms, 168 items
  (108 components and 60 original experiences), 40 dossiers, editable accent/speed/density
  controls, unified `ddx-saved-v1` storage, Boards, Mixer and Workspace integration, deep links.
- Reference image analysis (`/design/reference`): local-only pixel analysis, estimates and
  actions, no upload.
- AI Hub (`/ia`) and AI Security Lab (`/security/ai`): local demos and a defensive lab.
- Saved data compatibility and version 0.70.0 in `package.json`, NOTICE, README and docs.
- Test hardening: explicit hydration wait; tests for 0.69.0 saved data, legacy `ddx-favorites`,
  image privacy and offline standalone HTML export.

## Validation

| Gate | Result |
| --- | --- |
| `tsc --noEmit` | 0 errors |
| `eslint .` | 0 errors / 0 warnings |
| `vitest run` | **772/772** (103 files), 0 failures |
| `npm run build` | exit 0 (0.70.0, local production build) |
| `npm audit --audit-level=high` | 0 vulnerabilities (also `--omit=dev`) |
| Playwright Chromium (local production build) | **220 passed**, 0 failed (3.9 min) |
| Playwright Firefox (local production build) | **207 passed + 13 skipped** (declared capabilities), 0 failed (4.6 min) |
| Playwright WebKit (local production build) | **207 passed + 13 skipped** (declared capabilities), 0 failed (7.4 min) |
| Axe (0.70 code, local production build, this release cycle) | 64 pages, 0 violations; 30 theme states (3 themes × 2 viewports × 5 states), 0 violations; 60 gallery experiences, 0 violations |
| Lighthouse mobile (local production build, this release cycle) | 5 pages: 100/100/100/100 |
| Lighthouse desktop (local production build, this release cycle) | 100 in all categories on every page except home performance 94 (LCP 364 ms, TBT 187 ms) |
| i18n and links audits (this release cycle) | PT/EN coverage 100%; 2,356 sitemap URLs, 483 internal links and 168 deep links with 0 failures; 20 official sources: 17 reachable, 3 restricted (Blender 403, Uiverse 403, Rare UI 429) |
| Screenshot sweep (this release cycle) | 60 captures (4 pages × 3 themes × 5 widths 320/390/768/1440/1920), 0 overflow, 0 theme mismatches, 0 empty demos; contact sheets inspected visually |

Lighthouse and Axe were measured on the same application code earlier in the release cycle;
the final bump changes version metadata, docs and tests only. The published 0.69.0 baseline
(`https://devdocx-web.vercel.app`) measured slower on the same machine: mobile home 99, desktop
home 83, transfer 902 kB vs 784 kB local; its `/design/platforms` and `/design/reference` return
404 because those routes are new in 0.70.0.

### Hydration investigation (favourites)

The old WebKit failure happened before the favourites page was interactive: the test clicked
"Criar" while the SSR HTML was visible but React had not attached its handlers yet, and
`waitForLoadState("networkidle")` returned too early under WebKit load. The test now waits for
the application's own `html[data-hydrated="true"]` signal (set in `components/shell.tsx` after
the client effect runs). A WebKit repro confirmed the page hydrates and works; the same test
plus the new 0.69.0 data-compatibility tests pass on all three engines. No application hydration
defect was found; the regression test no longer relies on a network heuristic.

### Saved data compatibility

Vitest covers legacy `ddx-favorites`, legacy gallery storage and 0.69.0 saved files without
`gallery`/`mixers`. Playwright seeds a real 0.69.0 `ddx-saved-v1` (items, collection, note, tags)
and a legacy `ddx-favorites` list before loading `/favorites`; both load with no page errors,
the collection is intact and the old favourites key is kept. Workspace and Mixer keys are
unchanged.

### Reference image privacy

Code review: `reference-analyzer.tsx` uses `URL.createObjectURL`, `Image`, an in-memory canvas
and `getImageData` only; it makes no `fetch`, beacon or form request. An E2E test uploads a real
PNG after hydration and fails if any non-GET request is made or if the image bytes appear in
any request body while the analysis runs. Result: no request, 0 failures.

### Standalone experience export

The gallery composes the selected item into an editable Mixer recipe. The Mixer HTML export is
a single file with inline CSS and tokens, no script, no external `src`/`href`/`url()` and no
`@import`. A Playwright test downloads the HTML from a gallery experience, checks those
properties, then opens the saved file from disk with the browser context **offline** and verifies
the stage and headline render. Token CSS and the Markdown prompt are plain text files usable
outside DevDocX.

## Credentials, files and dependencies

- Vercel project `devdocx` (Hobby, team `caiocesarpudim5-9667s-projects`) inspected through the
  Vercel CLI without reading values: **Production** has `AI_DISABLED`, `AI_MAX_TOKENS`,
  `TRUST_PROXY`, `PLAYGROUND_NETWORK`, `VERCEL_PREVIEW_FEEDBACK_ENABLED`, `GROQ_API_KEY` (Secret)
  and the Upstash Marketplace variables `KV_REST_API_URL`, `KV_REST_API_TOKEN`,
  `KV_REST_API_READ_ONLY_TOKEN`, `KV_URL`, `REDIS_URL`. **Preview** has **no** environment
  variables, so Production secrets are not exposed to previews. No service, key, database or
  variable was created or changed.
- Repository scan found no secret-shaped values; `.env.local` is absent, `.env*`, `.vercel`,
  `*.tsbuildinfo`, `artifacts/`, `test-results/` are ignored. Raw per-theme PNGs and Lighthouse
  HTML reports stay local; summaries and contact sheets are committed.
- `package.json` dependency list is unchanged; `npm audit` reports 0 vulnerabilities. The new
  OWASP mark is from Simple Icons (CC0-1.0, mark remains a trademark) and is registered in
  `lib/brand-extra.ts`.
- README keeps the CodeNexus acknowledgement, the no-official-partnership note and the Discord
  invitation (`https://discord.gg/ePtEsMMUd`).

## Deployment strategy (after authorisation)

Current public production deployment and rollback target:

- Alias `https://devdocx-web.vercel.app`
- Deployment `dpl_8ZFGuZQMjRpKxtDDRBHpHhFqgQP5` (Ready 2026-12-17 15:05 UTC, commit `33185f2`,
  version 0.69.0)

Steps:

1. Owner authorises push of the release commit and deployment.
2. Push the local commit (or deploy the commit directly) and let the Preview / build check pass.
3. Run `vercel deploy --prod --skip-domain` from the clean commit. Vercel builds with the existing
   Production variables (Groq secret, Upstash counters, `AI_DISABLED=0`, limits, `TRUST_PROXY=1`,
   `PLAYGROUND_NETWORK=off`) but **does not move the public domain**. No secret is copied to
   Preview.
4. On the unique production URL returned by step 3, confirm: `/settings` shows version `0.70.0`,
   the new commit and a fresh build time; `GET /api/chat` reports `configured:true`,
   `store:"shared"` and limits 75/day, 6,000 tokens/min, 160,000 tokens/day; `/api/ai/health`
   reports reachable; one PT and one EN question return grounded answers with no key leakage;
   the next rapid request returns the app 429 with deterministic fallback; Upstash counters only
   move for accepted requests; new routes `/design/platforms`, `/design/reference`, `/ia` and
   `/security/ai` return 200; quick browser smoke at 390 px with no overflow.
5. Promote only if every check passes: `vercel promote <deployment-url>` (or Vercel dashboard
   "Promote to Production"), then confirm `https://devdocx-web.vercel.app/settings` serves 0.70.0.

## Rollback procedure

- Fastest: Vercel dashboard → Deployments → Instant Rollback to
  `dpl_8ZFGuZQMjRpKxtDDRBHpHhFqgQP5`, or `vercel rollback` (CLI) / `vercel promote` on that
  deployment. The public alias moves back in seconds.
- Git: revert the release commit on `main` (no history rewrite while rolling back). A push of the
  revert creates a new production deployment; the Vercel rollback above is independent and
  immediate.
- Data: no database migration and no change to existing `localStorage` keys. Rolling back does
  not delete user data; 0.70.0 adds only optional fields, and 0.69.0 ignores unknown keys.
- Cost: no new service or paid plan; rollback costs 0 €.

## Limitations

- Live AI answers were not re-tested in production during preparation (no production secrets
  used locally and no deployment made); they are validated by the existing Groq/Upstash code,
  unit tests, previous production validation and the staged checklist above.
- WebKit is Playwright WebKit, not real Safari. Real mobile hardware, physical GPU and screen
  readers were not tested.
- Lighthouse and Axe numbers are from the local production build; the production environment is
  validated in the staged deployment before promotion.
