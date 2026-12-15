# Changelog

All notable changes to DevDocX are recorded here. The project follows semantic versioning
for the application (`0.x` until a stable `1.0`).

## 0.69.0 — 2026-12-15

Final 0.69.0 candidate, prepared for public release and the CodeNexus competition.

### Added

- 1,131-resource verified catalogue, universal library (736 entries), Effect Atlas (45
  effects), Creative Mixer, Creative Boards and Build My Vision project architect.
- Interactive labs: 13 security labs, 20 advanced Signature Lab demos, 24 motion presets and
  103 original prompts with Prompt Studio.
- Local Workspace with project export/import (JSON/Markdown) and no server storage.
- Full PT-PT/EN interface, Matrix Dark/Light themes, graphics quality modes, reduced motion,
  PWA manifest/service worker and mobile navigation.
- Public-edition asset policy: self-drawn monograms and honest pending-preview states replace
  third-party brand marks, website captures and repository cards; OFL texts for fonts and
  licence texts for all 9 icon sets are included.
- Public AI/network defaults: `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off`, with real `503`
  responses and clean deterministic fallbacks.
- CI workflow (typecheck, ESLint, Vitest, build, dependency audit, Playwright Chromium) and
  `NOTICE.md` with licence attribution.

### Changed

- README rewritten in Portuguese and English, with authentic public-edition captures,
  catalogue-derived numbers and the required CodeNexus acknowledgement.
- Public edition prepared from a clean export with no old history, no `.env.local`, no
  browser profiles, traces or temporary files.
- Playwright config deterministically disables AI and the network playground; the API Hub
  test verifies that no request is sent before the button press and that the disabled policy
  is reported.

### Fixed

- Assistant bundle regression from the 0.69 polish pass (palette contract + SSR empty state).
- Systems page horizontal overflow on 390 px viewports.
- Creative Board collection selection feedback and mobile layout issues carried from 0.68.

### Validation

- TypeScript 0 errors, ESLint 0 errors/warnings, Vitest 676/676 on the public edition
  (680/680 on the development seed), production build exit 0, `npm audit --audit-level=high`
  0 vulnerabilities.
- Chromium/Firefox/WebKit Playwright runs on the 0.69.0 development build: 202/202,
  189 + 13 skipped and 189 + 13 skipped, 0 failures.
- Lighthouse mobile medians on the development build: `/` 99, `/library` 95, `/assistant` 91
  (clean runs 100), `/mixer` 99; accessibility, best practices and SEO 100.
- See `docs/TESTING.md` for scope and remaining limitations.
