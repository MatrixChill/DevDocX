# Catalogue

## Files

| Dataset | Contents |
| --- | --- |
| `lib/data/development.ts` | IDEs, terminals, languages, runtimes, git, databases, cloud, mobile, desktop, games |
| `lib/data/ai.ts` | chat, coding agents, local models, providers, skills, MCP, generation tools |
| `lib/data/design.ts` | UI kits, components, animation, 3D, icons, type, colour, inspiration |
| `lib/data/integrations.ts` | editor extensions, browser extensions, skills, MCP servers, plugins |
| `lib/data/tools.ts` | system utilities, files, media, privacy, productivity, education, free resources |
| `lib/data/quality.ts` | testing, linting, accessibility, performance, observability |
| `lib/data/libs.ts` | frameworks and libraries by ecosystem |
| `lib/data/verification.json` | generated: status, HTTP code, final URL, timestamp per URL |

## Row schema

See `lib/data/rows.ts` for the exact tuple. Fields, grouped:

- identity: `name`, `url`, `repo?`, `docs?`, `download?`, `author?`
- classification: `category`, `sub?`, `tags[]`, `platforms[]`, `tech[]`, `compat[]`, `styles[]`
- commercial: `pricing`, `licenseGroup`, `license?`, `freeNotes?`, `priceNote?`
- capability flags: `features[]` (`offline`, `self-hosted`, `mcp`, `skills`, `api`, `plugin`…)
- editorial: `summary` (original, pt-PT), `pros?`, `cons?`, `install?[]`, `related?[]`
- trust: `needsReview?`, `note?`

`pricing` and `licenseGroup` are **independent**. Valid combinations include
open source + freemium (CLI free, hosted API paid) and proprietary + free (free tier).

## States

```
discovered → normalized → verifying → verified → published
                                  ↘ needs review → archived
```

- `published`: present in the app.
- `verified`: the checker reached the URL (200 or a resolved redirect) **and** no field is flagged.
- `needs review`: unreachable by automated requests, redirected unexpectedly, or a field marked
  `needsReview`.
- `discovered`: exists only in `data/candidates-*.json` and is not part of the app.

The badge in the UI is computed from this data. No page can say "verified" on its own.

## Adding a resource

1. Confirm on the official site: URL, licence, pricing, platforms, install command.
2. Append the row to the correct dataset; keep lists sorted by name within a section.
3. `npm run catalog:verify` — the new URL must resolve.
4. `npm run typecheck && npm test && npm run build`.
5. Open `/resources/<slug>` and check the generated page.

## Slugs

`lib/catalog.ts` derives slugs from the name: lowercase, diacritics removed, `#` → `-sharp`,
`++` → `-plus`. Collisions are disambiguated deterministically. Never hand-write a slug in a link;
always resolve through the catalogue.

Duplicate URLs are dropped at build time (591 curated rows currently produce 588 published
resources). The build logs each skip so the data can be cleaned up at the source.

## Search

- Normalises case, accents and punctuation; expands PT/EN synonyms ("grátis" → free, open source,
  freemium; "editor" → IDE, editor…).
- Scores name > tags > category > summary, then applies filters (all requested filters must match).
- Pagination is stable; results are deterministic for the same query and filter set.
- Unknown terms return an empty result instead of a random guess.

## Counts

`npm run catalog:stats` prints rows per dataset, verification states and flagged entries. Use those
numbers in documentation instead of estimating.
