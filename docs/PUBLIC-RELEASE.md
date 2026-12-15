# Public release preparation — 0.69.0

Updated: 2026-12-15. This document records the audit and decisions for the public export in
`.public-release/`. The validated local development tree (`master`, commit `18cadad`, build
`8a7d51b` of 0.69.0) was preserved unchanged.

## Clean export

- Created from `git archive HEAD` of the validated 0.69.0 tree into a separate repository
  (`git init -b main`) with **no old history**, no `.env.local`, no `node_modules`, no
  `.next`, no browser profiles, no traces and no test artifacts.
- The development copy and its history remain on the local machine; the old history
  contained third-party website captures and repository cards that were not cleared for
  redistribution, so it must not be published.
- Root `.gitignore` ignores `.env*` (except `.env.example`), `.next`, `node_modules`,
  `test-results*`, `artifacts`, `lib/build-info.json`, logs, `.vercel` and local agent tooling.

## Asset policy of the public edition

| Asset | Decision | Licence / attribution |
| --- | --- | --- |
| `public/brands` (445 SVG) | **Restored** after provenance review | SVG Logos 246 CC0-1.0; Simple Icons 158 CC0-1.0; Devicon 40 MIT; React Bits 1 MIT + Commons Clause. Texts in `licenses/brands/`; marks remain owner trademarks, used only to identify products. |
| `public/previews` (212 third-party site captures) | **Excluded** | Website copyright; 43 third-party sites without individual authorisation. Replaced by pending-preview states with the official link. |
| `public/repos` (14 GitHub OpenGraph PNG) | **Excluded** | Repository copyright. Cards show name, description and official link only. |
| `public/posters`, `public/materials`, own banner/logo/social preview, README captures | Included | Generated from the application itself (MIT). |
| `public/fonts` (16 WOFF2, 12 families) | Included | SIL OFL-1.1; texts in `public/fonts/licenses/`. |
| `public/icons` (45 669 indexed) | Included | 9 Iconify sets; texts in `licenses/icons/`. |
| `docs/screenshots`, recordings, visual audits, prompt proofs, old test artifacts | Excluded | Development evidence containing old third-party visuals; replaced by fresh public-edition captures in `docs/readme/screenshots/`. |
| Dev-only audit/status notes and old 195 KB changelog | Excluded | Referenced removed assets/old counts; replaced by `CHANGELOG.md` 0.69, `docs/TESTING.md`, this file. |

`lib/data/ecosystem-036.ts` previews are `null`; `lib/preview-captures.ts` is empty and
honest; `lib/brand.ts`, `lib/brand-data.ts` and `lib/brand-extra.ts` now serve the 445
licensed marks. The API Hub E2E test verifies the disabled network policy instead of an
outbound response. Nothing was deleted from the local development copy.

## Licences included

- **Code:** MIT (`LICENSE`, © 2026 MatrixChill and DevDocX contributors); summary in
  `NOTICE.md`.
- **Catalogue metadata written by DevDocX:** CC BY 4.0; attribution “DevDocX contributors”.
- **Brand marks:** 445 SVG with upstream licence texts in `licenses/brands/`; trademark notice
  in `NOTICE.md`, `docs/ASSET-PROVENANCE.md` and `/brands`.
- **Fonts:** 16 WOFF2 files, 12 families, SIL OFL-1.1; 12 official OFL texts downloaded from
  `google/fonts` into `public/fonts/licenses/`.
- **Icons:** 9 Iconify sets; 9 upstream licence texts in `licenses/icons/`; sources recorded
  in `lib/icon-sets.ts` and `docs/THIRD-PARTY-LICENSES.md`.
- **Own media:** posters, materials, banner, logo, social preview and README captures are
  generated from the application itself (MIT).
- The DevDocX MIT licence is **not** applied to third-party content or trademarks.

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
| `PLAYGROUND_NETWORK` | `off` | `POST /api/playground` → 503 `{"error":"network-disabled"}` (with a valid allow-listed endpoint id) |
| `GROQ_API_KEY` | **not set** | no provider request leaves the public deployment |

CSP keeps `'unsafe-inline'` (documented); HSTS, frame denial, nosniff, referrer, permissions,
COOP and CORP headers are present.

## Costs and hosting limits

- Target: Vercel **Hobby** (non-commercial use), project `devdocx` in
  `caiocesarpudim5-9667s-projects`, framework Next.js, Node 24 (`.nvmrc`), `npm ci`,
  `npm run build`.
- Project created 2026-12-15; settings set to Next.js, Node 24.x, install `npm ci`, build
  `npm run build`; environment variables `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off` in
  Production, Preview and Development. No Groq key or other secret was added.
- Deployment Protection: Standard Protection / Vercel Authentication is enabled
  (`ssoProtection` covers deployments; previews require Vercel login).
- No paid plan, domain or trial is contracted. Hobby fair-use limits and WAF rate-limit
  availability (1 rule on Hobby) are documented in `docs/HOSTING.md`.
- AI is disabled, so there is no provider cost; no outbound playground traffic.
- **Eligibility caveat:** Vercel's Terms of Service and Fair Use Guidelines restrict Hobby
  to personal/non-commercial use and define commercial usage as any Deployment used for the
  financial gain of anyone involved in any part of production. DevDocX itself is free, open
  source, with no payments, ads or affiliate links; however participation in a competition
  with monetary prizes may be read as financial gain. This has not been confirmed with
  Vercel and is a blocker for public production on Hobby.

## Validation summary

| Gate | Result |
| --- | --- |
| `npx tsc --noEmit` | 0 errors |
| `npx eslint .` | 0 errors / 0 warnings |
| `npx vitest run` | **680/680**, 91 files |
| `npm run build` | exit 0 with public env |
| `npm audit --audit-level=high` | 0 vulnerabilities |
| Playwright Chromium (public) | **202/202** (3.7 min) |
| Public routes checked | `/`, `/library`, `/assistant`, `/mixer`, `/brands`, `/open-source`, `/library/coverage`, `/workspace`, `/systems`, manifest, service worker, APIs: 200; `/brands/react.svg`: 200 |
| Runtime policy | `/api/chat` 503 `disabled`; `/api/playground` 503 `network-disabled`; `/api/ai/health` `configured:false`, `mode:"local"` |
| Visual recovery | `/explore` and `/resources/react` captures match the local development copy byte-for-byte; `/brands` reports 465 resources with an official mark and 445 local SVG marks |
| Development seed 0.69.0 (local) | Vitest 680/680; Playwright Chromium 202/202, Firefox 189+13 skipped, WebKit 189+13 skipped; Lighthouse medians 99/95/91/99 |

## Blockers and remaining steps

1. Protected Vercel preview deployment is pending validation; results are recorded in
   `docs/TESTING.md` after the deployment exists.
2. Hobby eligibility for a competition with monetary prizes is not confirmed by Vercel;
   production deployment on Hobby waits for resolution.
3. The GitHub repository `MatrixChill/DevDocX` does not exist yet and nothing has been pushed.
4. Public release, production deployment, GitHub Website field, README production URL and
   the MIT + CC BY 4.0 licence proposal need explicit final approval after the protected
   preview is validated.
5. Known limits: no independent legal/security audit; third-party website captures and
   repository cards excluded; AI/network playground disabled publicly; CSP `'unsafe-inline'`;
   in-memory rate limit not global.
