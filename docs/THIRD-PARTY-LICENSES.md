# Third-party licences and attribution

Checked against `package-lock.json` on 2026-12-15. Licence identifiers are the ones declared by
the installed packages, not inferred from a website. Asset provenance is in
`docs/ASSET-PROVENANCE.md`; the summary notice is in `NOTICE.md`.

## Runtime dependencies

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| `next` | 16.5.0 | MIT | application framework |
| `react` | 19.3.1 | MIT | UI runtime |
| `react-dom` | 19.3.1 | MIT | DOM renderer |
| `three` | 0.180.0 | MIT | WebGL scenes |
| `lucide-react` | 1.87.0 | ISC | interface icons (bundled) |
| `zod` | 4.6.7 | MIT | request validation |
| `clsx` | 2.1.1 | MIT | class-name composition |
| `@iconify-json/*` (9 sets) | 1.2.x | ISC / MIT / Apache-2.0 / CC0-1.0 per set | icon data, served locally by `/api/icons` |

`@dimforge/rapier3d-compat` appears in the lockfile as a transitive dependency of
`@types/three`; it is not imported by the application.

## Development dependencies

| Package | Version | Licence |
| --- | --- | --- |
| `typescript` | 5.9.3 | Apache-2.0 |
| `eslint` | 9.39.5 | MIT |
| `eslint-config-next` | 16.5.0 | MIT |
| `tailwindcss` | 4.3.5 | MIT |
| `@tailwindcss/postcss` | 4.3.5 | MIT |
| `vitest` | 4.1.12 | MIT |
| `@playwright/test` | 1.65.2 | Apache-2.0 |
| `@axe-core/playwright` | 4.14.1 | MPL-2.0 |
| `sharp` | 0.35.6 | Apache-2.0 |
| `tsx` | 4.23.15 | MIT |
| `@types/node`, `@types/react`, `@types/react-dom`, `@types/three` | — | MIT |

Transitive packages carry their own licences (MIT, ISC, BSD, Apache-2.0, MPL-2.0, 0BSD and
others). `npm ls --all` or `license-checker` can regenerate the complete list. `npm audit
--audit-level=high` reported 0 vulnerabilities on 2026-12-15.

## Content and data

| Material | Licence / status | Notes |
| --- | --- | --- |
| DevDocX source code | MIT (`LICENSE`, `package.json`) | Copyright © 2026 MatrixChill and DevDocX contributors |
| Catalogue metadata written by DevDocX | CC BY 4.0 (`NOTICE.md`) | descriptions are original, not copied; attribute “DevDocX contributors” |
| OWASP project pages referenced by the catalogue | CC BY-SA 4.0 (OWASP API Security project; other OWASP projects may differ) | linked and summarised, not reproduced |
| APIsec University | proprietary course content | linked only |
| HackTricks | CC BY-NC 4.0 (as recorded in the row) | linked only |
| FMHY | discovery index only | no FMHY text is reproduced; see `docs/SOURCES.md` |
| Icons | 45 669 indexed (46 946 checked in the installed packages) from 9 Iconify sets | ISC, MIT, Apache-2.0 and CC0-1.0; texts in `licenses/icons/`; Simple Icons marks remain trademarks |
| Fonts | 16 WOFF2 files, 12 families | SIL OFL-1.1; texts in `public/fonts/licenses/` |
| Brand marks | 445 SVG from open sets: SVG Logos 246 (CC0-1.0), Simple Icons 158 (CC0-1.0), Devicon 40 (MIT), React Bits 1 (MIT + Commons Clause) | texts in `licenses/brands/`; marks remain owner trademarks, used only to identify the product |
| Website captures | **not included** in this public edition | third-party copyright; replaced by pending visual states and official links |
| Repository cards | **not included** in this public edition | repository copyright; cards show name, description and link only |
| Posters, materials and UI captures in `public/` and `docs/readme/` | generated from this application's own demos and interface | project MIT |

## Attribution rules

- When a catalogue description is based on a project's documentation, the row's `sources`
  field names the discovery source and the resource links to the official site.
- Do not paste licence text, README prose or documentation paragraphs into the catalogue.
- Do not add an install command for a tool whose licence forbids redistribution; linking is
  not redistribution, but bundling is.
- If a resource's licence is unknown, the row says `unknown` and is marked for review. It is
  never guessed.
- Do not apply the DevDocX MIT licence to third-party assets.

## Reporting a licensing problem

Open a private security advisory (see `SECURITY.md`) or contact the maintainer. Include the
resource slug, the licence you believe is correct and a primary source.
