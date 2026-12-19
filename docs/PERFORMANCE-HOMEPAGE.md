# Homepage performance pass (0.70.2, separate from the security commit)

Status: **local change, not pushed and not deployed.** The security fix stays in commit
`1898305` (0.70.1); this performance work is commit `92dcfda` and is prepared for release as
0.70.2 together with the Phase 4 memory and accessibility fixes.

## What changed

- **Initial JavaScript:** dialogs (`Onboarding`, `CommandPalette`, `PageHelp`) load on demand;
  `Onboarding` opens on the first event instead of rendering with every page. The homepage
  `PersonalPanel` receives compact, server-localised trail/pack maps instead of importing the
  editorial, pack and support-editorial modules.
- **Below the fold:** homepage library previews mount their demo engine only when the card
  approaches the viewport (poster placeholder until then). The showcase and bento sections
  keep their existing server markup.
- **Three.js scene:** named Three.js imports; shaders compile asynchronously with
  `renderer.compileAsync` before the first frame instead of blocking the first `render()`.
  The existing adaptive profile, software-renderer fallback, visibility observer, FPS cap and
  reduced-motion poster remain in force.
- **Particle word:** the glyph mask is sampled from a 160×70 mask instead of 640×280, the mask
  is sampled once per size, and frames are drawn through one `ImageData` buffer with CPU-backed
  canvases (`willReadFrequently`) instead of hundreds of `fillStyle`/`fillRect` calls. This
  removes a long GPU-readback stall on first load without removing the effect.
- **E2E geometry test:** the homepage preview geometry check now scrolls the library section
  into view before measuring mounted demos, matching the progressive mount behaviour.

## Lighthouse desktop before/after

Same machine, same command, production build on `127.0.0.1:3115`, 5 runs each. Desktop
preset, `throttlingMethod: simulate`, CPU slowdown 1.

```bash
CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" \
  npx --yes lighthouse@13.8.0 http://127.0.0.1:3115/ --preset=desktop --quiet \
  --chrome-flags="--headless=new --no-sandbox" --output=json --output-path=...
```

| Metric (median of 5) | Before (1898305) | After | Change |
| --- | ---: | ---: | ---: |
| Performance score | 70 | **99** | +29 |
| Total Blocking Time | 893 ms | **94 ms** | −799 ms (−89%) |
| Largest Contentful Paint | 364 ms | 365 ms | +1 ms |
| Cumulative Layout Shift | 0.0063 | 0.0089 | +0.0026 |
| JavaScript transferred | 415 KB | **214 KB** | −201 KB (−48%) |
| Long tasks | 2 | 2 | 0 |
| Longest task | 547 ms | **195 ms** | −352 ms |
| Total long-task time | 1036 ms | **287 ms** | −749 ms |

Individual after runs (perf / TBT ms / LCP ms / CLS / JS KB): 99/94/368/0.0089/214,
99/97/365/0.0089/214, 99/94/365/0.0089/214, 99/94/365/0.0089/214, 99/94/365/0.0063/214.
The two remaining long tasks are the scene's shader compile (~195 ms) and first render
(~95 ms); hydration is no longer a long task.

The baseline desktop mobile-preset comparison was not re-captured before/after in this pass.
Three mobile-preset runs after the change gave a median score **99**, TBT **30 ms**, LCP
**1505 ms**, CLS **0.0345**, JavaScript **214 KB**. These are informational, not a before/after
comparison.

## Post-load experience

Measured with Chrome (headless, hardware GPU) on the production build, desktop viewport
1350×940, 1.5 s settle after the scene becomes interactive:

- Scene canvas visible at ~2.0 s after navigation; `data-scene="interactive"` immediately
  after, once the idle-loaded chunk finished.
- 2 s `requestAnimationFrame` sample: ~165 fps on this display; no page errors or console
  errors during load, hover and click.
- Particle `DEV` canvas (184×94) has painted particles (618 non-transparent pixels).
- `prefers-reduced-motion: reduce`: scene stays on the CSS poster, `data-scene="poster"`, and
  the page has **0** canvases.
- Scene pointer move/click produces no errors; navigation links and reduced-motion fallbacks
  are covered by Playwright `matrix.spec.ts` and `matrix-regression.spec.ts`.

## Verification

- `npm run typecheck`: 0; `npm run lint`: 0; `npm test`: **795/795** (104 files);
  `npm run build`: 0.
- Playwright against the production build on `127.0.0.1:3115` for the homepage-sensitive
  suites (`matrix`, `matrix-regression`, `capture-budget`, `release-046`, `release-047`,
  `motion-fx`, `transitions`, `product`, `i18n`, `library`, `assistant`,
  `hydration-input`): Chromium **69 passed** (64 from the initial run plus the updated
  `release-046` file **5/5**); Firefox **62 passed + 7 skipped**; WebKit **62 passed +
  7 skipped**. Skips are the declared View Transitions browser capability on non-Chromium
  engines.
- No credentials, quotas or remote services were used; no push or deployment was done.
