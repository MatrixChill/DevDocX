# Public release preparation — 0.69.0

Updated: 2026-12-15. This document records the audit and decisions for the public export in
`.public-release/`. The validated local development tree (`master`, commit `18cadad`, build
`8a7d51b` of 0.69.0) was preserved unchanged.

## Clean export

- Created from `git archive HEAD` of the validated 0.69.0 tree into a separate repository
  (`git init -b main`) with **no old history**, no `.env.local`, no `node_modules`, no
  `.next`, no browser profiles, no traces and no test artifacts.
- The development copy and its history remain on the local machine; the old history
  contained third-party brand marks, website captures and repository cards, so it must not
  be published.
- Root `.gitignore` ignores `.env*` (except `.env.example`), `.next`, `node_modules`,
  `test-results*`, `artifacts`, `lib/build-info.json`, logs and local agent tooling.

## Removed from the public variant (kept in the development copy)

| Removed | Reason | Replacement in the public edition |
| --- | --- | --- |
| `public/brands` (445 SVG marks) | Trademarks; redistribution not validated | Self-drawn monograms from initials; `/brands` explains the policy |
| `public/previews` (212 third-party site captures) | Website copyright; no individual authorisation | Honest pending-preview state with the official link |
| `public/repos` (14 GitHub OpenGraph PNG) | Repository copyright | Repository cards show name, description and link only |
| `docs/screenshots`, recordings, visual audits, prompt proofs, old test artifacts | Development evidence containing old UI/third-party visuals | Fresh public-edition captures in `docs/readme/screenshots/` |
| Dev-only audit/status notes and old 195 KB changelog | Referenced removed assets/old counts | `CHANGELOG.md` 0.69, `docs/TESTING.md`, this file |
| `lib/brand-data.ts`, `lib/brand-extra.ts`, preview manifests/scripts | Declared removed assets | `lib/brand.ts` (monograms), `lib/preview-captures.ts` (empty, honest) |

Also adjusted in the public tree: `lib/data/ecosystem-036.ts` previews are `null`; `lib/stats.ts`
no longer reports stored brand marks; `app/brands/page.tsx` and `app/open-source/page.tsx`
explain the public policy; tests for brands/previews expect zero third-party assets; the API
Hub E2E test verifies the disabled network policy instead of an outbound response.

## Licences included

- **Code:** MIT (`LICENSE`, © 2026 MatrixChill and DevDocX contributors); summary in
  `NOTICE.md`.
- **Catalogue metadata written by DevDocX:** CC BY 4.0; attribution “DevDocX contributors”.
- **Fonts:** 16 WOFF2 files, 12 families, SIL OFL-1.1; 12 official OFL texts downloaded from
  `google/fonts` into `public/fonts/licenses/`.
- **Icons:** 9 Iconify sets; 9 upstream licence texts in `licenses/icons/`; sources recorded
  in `lib/icon-sets.ts` and `docs/THIRD-PARTY-LICENSES.md`.
- **Own media:** posters, materials, banner, logo, social preview and README captures are
  generated from the application itself (MIT).
- The DevDocX MIT licence is **not** applied to third-party content.

## Secrets and privacy audit

- Public export scan: no `GROQ_API_KEY`/provider key values, no GitHub/Vercel tokens, no
  private keys, no `.env.local`, no browser profiles or temporary files.
- `.env.example` contains only empty placeholders plus the public defaults `AI_DISABLED=1`
  and `PLAYGROUND_NETWORK=off`.
- The real local `.env.local` (with a `GROQ_API_KEY`) stayed only in the development copy and
  is ignored; it was never copied to the export, logs or Vercel.
- No credential is exposed through `NEXT_PUBLIC_*`.

## Public runtime configuration

| Variable | Value | Verified behaviour |
| --- | --- | --- |
| `AI_DISABLED` | `1` | `POST /api/chat` → 503 `{"error":"disabled",...}`; `/api/ai/health` → `configured:false`, `mode:"local"` |
| `PLAYGROUND_NETWORK` | `off` | `POST /api/playground` → 503 `{"error":"network-disabled"}` |
| `GROQ_API_KEY` | **not set** | no provider request leaves the public deployment |

CSP keeps `'unsafe-inline'` (documented); HSTS, frame denial, nosniff, referrer, permissions,
COOP and CORP headers are present.

## Costs and hosting limits

- Target: Vercel **Hobby** (non-commercial use), project `devdocx`, official GitHub–Vercel
  integration, framework Next.js, Node 24 (`.nvmrc`), `npm ci`, `npm run build`.
- No paid plan, domain or trial is contracted. Hobby fair-use limits and WAF rate-limit
  availability (1 rule on Hobby) are documented in `docs/HOSTING.md`.
- AI is disabled, so there is no provider cost; no outbound playground traffic.

## Validation summary

| Gate | Result |
| --- | --- |
| `npx tsc --noEmit` | 0 errors |
| `npx eslint .` | 0 errors / 0 warnings |
| `npx vitest run` | 676/676, 91 files |
| `npm run build` | exit 0 with public env |
| `npm audit --audit-level=high` | 0 vulnerabilities |
| Playwright Chromium (public) | 202/202 (3.6 min) |
| Public routes checked | `/`, `/library`, `/assistant`, `/mixer`, `/open-source`, `/brands`, `/library/coverage`, `/workspace`, `/systems`, manifest, service worker, APIs: 200 |
| Development seed 0.69.0 (local) | Vitest 680/680; Playwright Chromium 202/202, Firefox 189+13 skipped, WebKit 189+13 skipped; Lighthouse medians 99/95/91/99 |

## Blockers and remaining steps

1. Vercel authentication has not been completed yet; project `devdocx` and protected preview
   are pending the account login.
2. The GitHub repository `MatrixChill/DevDocX` does not exist yet and nothing has been pushed.
3. Public release, production deployment, GitHub Website field and README production URL wait
   for explicit final approval after the protected preview is validated.
4. Known limits: no independent legal/security audit; third-party assets excluded; AI/network
   playground disabled publicly; CSP `'unsafe-inline'`; in-memory rate limit not global.
