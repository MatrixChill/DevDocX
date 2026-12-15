# Sources, discovery and licences

## How discovery works

`scripts/discover.mjs` extracts **URLs only** from documentation and records them as candidates.
Nothing is published automatically: a candidate becomes a resource only after a human confirms it on
the primary source, writes an original description and records licence and pricing.

It never reads credentials, `.env` files, databases, private conversations or binaries, and it does
not execute anything found in the documents.

## Discovery results (2026-12-03)

| Source | Scope | Candidates |
| --- | --- | --- |
| FMHY (`fmhy/edit`, 12 relevant docs) | developer, system, file, internet, text, privacy, AI, education, Linux/macOS, storage, image, gaming tools | **13,283** unique URLs |
| Local project documentation (read-only) | `.md`/`.mdx`/`.json`/`.yaml` documentation, 800 files scanned, dependencies and builds excluded | **3,097** unique URLs |
| Union | deduplicated by host + path | **16,336** URLs / 8,552 hosts |

Reports: `data/reports/discovery-fmhy.md`, `data/reports/discovery-projects.md`.
Raw candidate lists (`data/candidates-*.json`) are git-ignored: they are working data, not a
catalogue.

These numbers describe **investigation**, not curation. The published catalogue contains the
resources that were individually confirmed; the rest is a backlog, not a claim.

## Exclusions

- Piracy, cracked software, cheats, unauthorised streaming and repacks — excluded by policy, and the
  FMHY piracy sections are skipped by the parser.
- Pure entertainment and unrelated media catalogues.
- Dead, parked or duplicate entries.
- Anything that could not be confirmed on a primary source.

## FMHY and content licensing

FMHY is used **only as a discovery index**. Its repository does not grant a licence to reuse its
text, so no FMHY description, category structure or wording is copied. DevDocX descriptions are
written independently, in Portuguese, and every published resource links to its own official site.

## Primary sources used for confirmation

Official product sites, official documentation, official pricing pages, official repositories and
package registries (npm, PyPI, crates.io, NuGet), plus editor marketplaces (VS Code Marketplace,
Open VSX, JetBrains Marketplace) and skill/MCP registries where relevant.

Directories (awesome lists, Product Hunt, AlternativeTo, free-for.dev, GitHub trending) were used to
find candidates, never as the sole proof of a fact.

## Attribution

- Catalogue metadata: CC BY 4.0 — attribute "DevDocX contributors".
- Code: MIT.
- Product names, logos and marks belong to their owners; DevDocX does not redistribute their assets.

## Runtime dependency licences

| Package | Licence |
| --- | --- |
| next | MIT |
| react, react-dom | MIT |
| zod | MIT |
| clsx | MIT |
| lucide-react | ISC |
| tailwindcss | MIT |
| typescript, vitest, eslint, eslint-config-next | MIT / Apache-2.0 (eslint) |

Verify with `npm ls --all` and each package's `LICENSE` before redistributing a build.

## Local project investigation

Public references found in the author's other projects were recovered as URLs only and treated as
candidates; no implementation code, private paths, credentials or personal data were copied into
DevDocX, and no file outside the documentation set was read. Origins are stored as project names in
the candidate report, never as absolute paths in the application.
