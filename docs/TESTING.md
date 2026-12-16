# Testing and evidence — 0.69.0 public edition

Updated: 2026-12-15. Results below were measured on this machine (Windows, Node 24.13.0,
npm 11.6.2) and on the protected Vercel preview. Nothing in this file is inferred from an
earlier release.

> **Atualização 2026-12-16 — IA ativa na beta pública:** o registo abaixo (2026-12-15) descreve
> o estado com `AI_DISABLED=1`. Em 2026-12-16 o assistente foi ativado em produção com a chave
> Groq numa variável secreta da Vercel e limites em camadas (Vercel Bot Protection + WAF +
> aplicação + conta Groq), mantendo o fallback determinístico. Gates locais medidos em
> 2026-12-16: `npx tsc --noEmit` 0, `npx eslint .` 0, `npx vitest run` **699/699**
> (93 ficheiros), `npm run build` exit 0; Playwright Chromium no build de produção local
> **204/204** (3,4 min); teste real local com 7/7 perguntas PT/EN, 429 com `retry-after`, 502 com
> fornecedor indisponível e contador Upstash validado em base temporária. Detalhes em
> [`AI-ASSISTANT.md`](AI-ASSISTANT.md). Em produção (2026-12-16, código `9d1dad3`):
> `GET /api/chat` com `configured:true`, `store:"shared"`, `globalPerDay:75`,
> `tokenBudgetPerMinute:6000` e `tokenBudgetPerDay:160000`; `/api/ai/health` com
> `configured:true` e `reachable:true`; respostas reais PT/EN 200 com `openai/gpt-oss-120b`;
> 3.º pedido com 429 da aplicação (`retry-after: 54`) e fallback determinístico; contadores
> confirmados na base Upstash (2 pedidos, 4772 tokens reservados; o 429 não incrementou);
> mobile 390 px sem overflow e badge visível; Bot Protection em `Challenge` e WAF de 8/60 s.
> Upstash for Redis ativo em Production pelo Marketplace da Vercel (`KV_REST_API_URL`/
> `KV_REST_API_TOKEN`).

## Public-edition gates

Run in the clean public export with `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off`:

| Gate | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | **pass**, 0 errors |
| Lint | `npx eslint .` | **pass**, 0 errors / 0 warnings |
| Unit/integration | `npx vitest run` | **680 passed**, 91 files, 0 failed |
| Production build | `npm run build` | **exit 0** |
| Dependency audit | `npm audit --audit-level=high` | **0 vulnerabilities** |
| Runtime policy | `POST /api/chat` | **503** `{"error":"disabled",...}` |
| Runtime policy | `POST /api/playground` | **503** `{"error":"network-disabled"}` |
| Runtime policy | `GET /api/ai/health` | **200** `configured:false`, `mode:"local"` |
| Routes | `/`, `/library`, `/assistant`, `/mixer`, `/brands`, `/open-source`, `/library/coverage`, `/workspace`, `/systems`, `/manifest.webmanifest`, `/sw.js`, `/api/palette?q=react` | **200** |
| Security headers | production server response | CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, Referrer-Policy, Permissions-Policy, COOP/CORP present |

The brand registry suites were restored with the 445 licensed local SVG marks (SVG Logos,
Simple Icons, Devicon and React Bits; licence texts in `licenses/brands/`). The preview
suites test the public policy that third-party website captures are not shipped. No
assertions were skipped or weakened to hide a failure.

### Playwright (public edition)

Playwright is run with `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3102` against the public build,
with the web server environment setting `AI_DISABLED=1`, `PLAYGROUND_NETWORK=off` and empty
provider keys. The API Hub test was updated to assert the real public policy: no request is
sent before pressing the send button, one request is sent on press, and the page reports
`network-disabled` instead of a live HTTP response.

- **Chromium:** **202/202 passed** (3.7 min), 0 failures, on the public build at
  `http://127.0.0.1:3102` with the 445 restored brand marks and the preview policy. The API
  Hub policy test passed within that run (and a focused rerun of `e2e/apis.spec.ts` passed
  **3/3**).
- **Firefox / WebKit:** the public asset policy changes cover brand marks, excluded captures,
  pending states and test expectations; the three-engine matrix below was executed on the
  0.69.0 development build, not re-run on the public copy.

### Protected Vercel preview (2026-12-15)

Project `devdocx` in `caiocesarpudim5-9667s-projects` (Vercel Hobby): framework Next.js,
Node 24.x, install `npm ci`, build `npm run build`. Environment variables:
`AI_DISABLED=1`, `PLAYGROUND_NETWORK=off`, `VERCEL_PREVIEW_FEEDBACK_ENABLED=0`; no
`GROQ_API_KEY` and no other secret. Vercel Authentication is set to **All Deployments**:
anonymous requests to both the preview URL and the (auto-created) production URL return
**302** to `vercel.com/sso-api`. The production deployment was created automatically by
Vercel for the project's first deployment and is protected; it was not made public. Access
for the checks below used a temporary automation bypass secret that is not stored in this
repository, in the docs or in logs.

| Check | Result |
| --- | --- |
| Build on Vercel | `npm ci` added 433 packages, 0 vulnerabilities; `next build` compiled and generated 2,522 static pages; deployment Ready (about 2 min first build, 53 s preview) |
| Routes | `/`, `/library`, `/assistant`, `/mixer`, `/brands`, `/open-source`, `/library/coverage`, `/workspace`, `/systems`, `/resources/react`, `/brands/react.svg`, `/manifest.webmanifest`, `/sw.js`, `/api/palette?q=react`, `/settings` → **200** |
| Fonts and images | WOFF2 preload → **200** `font/woff2`; `/posters/showcase-effect-aurora.webp` → **200** `image/webp`; `/brands/react.svg` → **200**; `/icons/icon-192.png` and `/icons/icon-512.png` → **200** |
| PWA | manifest served with icons, `start_url: /`, `display: standalone`; service worker served |
| i18n | `ddx-locale=en` cookie serves `<html lang="en">` and the English title/copy |
| Runtime policy | `/api/chat` → **503** `disabled`; `/api/playground` (valid allow-listed endpoint) → **503** `network-disabled`; `/api/ai/health` → `configured:false` |
| Security headers | CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, Referrer-Policy, Permissions-Policy, COOP/CORP present on the deployment |
| Playwright Chromium on preview | **193/202 passed** in 10.6 min; the 9 failures were English-locale tests that set their cookie on hardcoded domain `127.0.0.1`, not a product failure |
| English-locale rerun on preview | The affected scenarios were re-run with the preview host as the cookie domain: **11/11 passed** (i18n 8, security lab 1, component studios 2) |
| Final preview commit | `6bb9441`; Settings shows `Versão 0.69.0`, `Commit 6bb9441`, generated 2026-12-15 17:22 UTC; build log `[build-info] 0.69.0 · 6bb9441` |
| Lighthouse mobile on final preview | median `/` **95** (LCP 1.42 s, TBT 223 ms, CLS 0.000, 640 KiB), `/library` **96** (LCP 2.07 s, TBT 103 ms, 729 KiB), `/mixer` **100** (LCP 1.26 s, TBT 15 ms, 433 KiB), `/assistant` **98** (LCP 1.27 s, TBT 167 ms, 434 KiB); accessibility **100** on all four; Best Practices **96** |
| Preview-only Lighthouse notes | SEO 54–58 is caused by Vercel's preview `X-Robots-Tag: noindex` and the protected `robots.txt`; Best Practices 96 is caused by one console error (`The script resource is behind a redirect, which is disallowed`) that does not appear in the local build runs. `VERCEL_PREVIEW_FEEDBACK_ENABLED=0` removed the earlier blocked `vercel.live` CSP error; the CSP was not relaxed |
| Logs | `vercel inspect --logs` reviewed: build warnings only (Node engines range notice, npm deprecations, esbuild postinstall notice), build and deployment completed; `vercel logs` returned 0 runtime entries in the CLI window and Hobby retention rejected a 2-hour range, so no runtime log history is available to cite |

### Development seed 0.69.0 (preserved locally, not part of this repository)

| Gate | Result |
| --- | --- |
| Build | `8a7d51b` (`dirty:false`), version 0.69.0; final docs commit `18cadad` |
| `npx tsc --noEmit` / `npx eslint .` | 0 / 0 |
| `npx vitest run` | **680/680** (91 files) |
| Playwright Chromium | **202/202** (229 s) |
| Playwright Firefox | **189 passed + 13 skipped**, 0 failures (268 s) |
| Playwright WebKit | **189 passed + 13 skipped**, 0 failures (424 s) |
| Lighthouse mobile (3 runs/page; 5 on assistant) | median `/` **99** (LCP 1.51 s, TBT 50 ms, CLS 0.031, 667 KiB); `/library` **95** (LCP 2.26 s, TBT 94 ms, 767 KiB); `/assistant` **91** (clean runs **100**; LCP 1.38 s, TBT 375 ms, 450 KiB); `/mixer` **99** (LCP 1.54 s, TBT 22 ms, 456 KiB); accessibility, best practices and SEO **100** on all four |
| Axe 96-state matrix | **96/96 states, 0 violations** (dev-seed matrix; reports were not exported) |
| Assistant quality | 6/6 real answers returned HTTP 200 on the dev seed; not exercised in the public copy because generation is disabled |
| Link verification | latest run on the dev seed: 1,514 rows, 1,462 verification entries (1,185 ok, 242 redirect, 6 error, 26 restricted, 3 TLS), 1,427 reachable, 16 needing review |

Skips in Firefox/WebKit are declared capabilities (View Transitions outside Chromium, WebM
recording outside Chromium, WebGL context-loss extension outside Chromium), not silenced
failures. WebKit is Playwright WebKit, not Safari.

## What the tests cover

- **Unit/integration (Vitest):** catalogue build/dedupe/slug integrity, search and intent,
  taxonomy, assistant origin/body/size guards and local fallback, security request guards,
  SSRF pinned-fetch, icons SVG limits, saved store and collections, mixer/boards exports,
  trails and progress, i18n, brand registry/licence policy and pending previews.
- **E2E (Playwright):** shell and navigation, search and command palette, resource pages,
  library, Effect Atlas, Creative Mixer, Creative Boards UI flow, Workspace, APIs and
  disabled playground policy, systems, i18n routes, mobile viewports, accessibility smoke,
  PWA and export flows.
- **CI:** `.github/workflows/ci.yml` runs `npm ci`, typecheck, ESLint, Vitest, `npm audit
  --audit-level=high`, production build, then Playwright Chromium with the public-demo env.
  It does not deploy to production.

## Security and privacy checks

- Tracked source and public export scan: no key-shaped values; no `.env.local`, browser
  profiles, traces or temporary files in the repository.
- The public export was created with a fresh Git history (`git init -b main`), so old
  development history and the original third-party assets are not present in it.
- Public policy confirmed live on the local public build and on the Vercel preview:
  `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off` return 503 on the generation and network
  routes with no outbound call.
- `npm audit --audit-level=high`: 0 vulnerabilities in the lockfile.

## What was not verified

- A public production deployment and custom domain were not part of the 2026-12-15 validation;
  the public beta is live at https://devdocx-web.vercel.app.
- Vercel Hobby eligibility for a competition with monetary prizes: not confirmed by Vercel.
- Real Safari, Edge, iOS, physical phone, physical GPU and screen-reader review.
- A strict CSP without `'unsafe-inline'`.
- A distributed/global AI rate limiter was not verified in the 0.69.0 public preview (AI was
  disabled there); the 2026-12-16 beta activation added layered controls documented in
  [`AI-ASSISTANT.md`](AI-ASSISTANT.md).
- Independent security audit, penetration test or load test.
- Runtime log history on Hobby (the CLI returned no entries and retention rejected a 2-hour
  window); build logs were reviewed instead.
- Link availability beyond HTTP reachability, or licence facts beyond cited sources.

## Reproduce

```bash
npm ci
npm run typecheck && npm run lint && npm test && npm run build
npm audit --audit-level=high
AI_DISABLED=1 PLAYGROUND_NETWORK=off npx next start --hostname 127.0.0.1 --port 3000
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 npx playwright test --project=chromium --workers=1
```
