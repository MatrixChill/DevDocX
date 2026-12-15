import { defineConfig, devices } from "@playwright/test";

/**
 * E2E against the real dev server on loopback.
 *
 * Two isolation rules, because the suite must not change with the machine:
 *  - the web server runs with the AI keys emptied, so "no provider" tests test
 *    what they say they test even when `.env.local` has a real key;
 *  - engine runs are separate (`--project=chromium` etc.) because running three
 *    browsers plus `next dev` in one process exhausted Windows resources
 *    (0xC0000142, DLL initialisation failure).
 *
 * WebKit here is Playwright's build, not Safari: passing WebKit is a useful
 * signal, never proof of Safari behaviour.
 *
 * Trace files (0.69.1). `retain-on-failure` writes a trace for every test under
 * `test-results/.playwright-artifacts-N/traces/` and copies or renames those
 * files while `browserContext.close` runs. On Windows an antivirus or indexer
 * scan can hold a transient handle to one of them, which produced the 5
 * teardown-only EPERM/ENOENT failures recorded on 2026-12-15 without any
 * assertion failing. Tracing is therefore opt-in (`PLAYWRIGHT_TRACE=retain-on-failure`
 * or `on`), and the default keeps failure screenshots plus Playwright's
 * error-context. Each engine writes under its own results folder so one
 * engine's cleanup or crash cannot remove another engine's artifacts.
 */
const externalBaseURL = process.env.PLAYWRIGHT_BASE_URL;
const trace = (process.env.PLAYWRIGHT_TRACE ?? "off") as "off" | "on" | "retain-on-failure";

export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  preserveOutput: "failures-only",
  reporter: [["list"], ["json", { outputFile: "docs/test-results/playwright.json" }]],
  use: {
    baseURL: externalBaseURL ?? "http://127.0.0.1:3000",
    trace,
    screenshot: "only-on-failure",
    // Reduced motion keeps smooth-scroll/animations from defeating actionability
    // checks. Visual verification is done separately with motion enabled.
    reducedMotion: "reduce",
    // A service worker can answer a fetch before page.route sees it (WebKit did),
    // which made the assistant fallback test consume a real server response.
    serviceWorkers: "block",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, outputDir: "test-results/chromium" },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, outputDir: "test-results/firefox" },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, outputDir: "test-results/webkit" },
  ],
  // A dev server already running for the visual pass cannot be duplicated: Next
  // holds a project-wide dev lock. CI uses the managed server; a local visual
  // pass can point the same suite at its explicit loopback origin instead.
  webServer: externalBaseURL
    ? undefined
    : {
        command: "npm run dev",
        url: "http://127.0.0.1:3000",
        reuseExistingServer: true,
        timeout: 120_000,
        // Empty values are captured by @next/env as "already set", so `.env.local`
        // cannot inject a provider into the deterministic suite.
        env: {
          GROQ_API_KEY: "",
          AI_API_KEY: "",
          OPENAI_API_KEY: "",
          AI_DISABLED: "1",
          PLAYGROUND_NETWORK: "off",
        },
      },
});
