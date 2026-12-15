# Contributing to DevDocX

Thanks for helping. The most valuable contribution is a **correct** catalogue entry, not a large
one.

## Ways to contribute

- Add a resource that is missing (see the schema below).
- Correct a price, licence, platform or link — include the primary source.
- Report a resource that is archived, discontinued or replaced.
- Improve a description so it explains what the tool is for, not marketing copy.
- Fix bugs, improve accessibility, add tests.

## Adding or editing a resource

Rows live in `lib/data/{development,ai,design,integrations,tools,quality,libs,security,research}.ts`
and follow the `Row` type in `lib/data/rows.ts`.

Checklist:

- [ ] Official URL checked manually (not only from a directory listing).
- [ ] Licence and pricing checked on the official pricing/licence page, and kept as separate axes.
- [ ] Free plan limitations described accurately, or left empty if unknown.
- [ ] Description written by you, in Portuguese (pt-PT), 1–2 sentences.
- [ ] Platforms and compatibility only where documented.
- [ ] Install command only if it is the official, documented one.
- [ ] Slug not already used (`grep` the datasets or use the generated page list).
- [ ] `npm run catalog:verify` executed; new URL resolves.
- [ ] `npm run typecheck && npm test` pass.

If something cannot be confirmed, set `needsReview: true` and add the note. A resource flagged for
review is more useful than a confident mistake.

## Do not

- Paste text from FMHY or any other directory. Attribution does not grant a content licence.
- Add piracy, cracked software, cheat or streaming resources.
- Add affiliate links, trackers or referral parameters.
- Add a resource "for volume". Duplicates and stale entries are worse than gaps.

## Code contributions

- TypeScript strict; no `any`, no unchecked index access.
- Keep server-only logic out of client components.
- New search/filter behaviour needs a test in `tests/`.
- UI changes must keep keyboard navigation, visible focus, 200% zoom and 320px width usable.
- Run `npm run typecheck && npm run lint && npm test && npm run build` before opening a PR.

## Commit messages

Short imperative subject, then why the change was made. Example:

```
Add Zed to the editor dataset

Verified licence (GPL-3.0) and the free tier on the official site; the previous
entry was missing the Linux platform tag.
```

## Reporting security issues

Do not open a public issue. See `SECURITY.md`.
