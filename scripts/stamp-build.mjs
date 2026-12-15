/**
 * Writes lib/build-info.json before a build.
 *
 * The settings page needs to say which version and build it is serving, so a
 * browser audit cannot mistake an old preview for the current tree. The file
 * holds no paths, no environment values and no credentials: version, the short
 * commit hash and the build time only.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

function commit() {
  const deployed = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.GITHUB_SHA;
  if (deployed) return deployed.slice(0, 7);
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}

function dirty() {
  try {
    // Tracked changes only: unrelated untracked folders must not label a build
    // as modified. `prebuild`/`predev` regenerate this file.
    return execFileSync("git", ["status", "--porcelain", "--untracked-files=no"], { encoding: "utf8" }).trim().length > 0;
  } catch {
    return false;
  }
}

const info = {
  version: pkg.version,
  commit: commit(),
  dirty: dirty(),
  builtAt: new Date().toISOString(),
};

writeFileSync(new URL("../lib/build-info.json", import.meta.url), `${JSON.stringify(info, null, 2)}\n`);
console.log(`[build-info] ${info.version} · ${info.commit}${info.dirty ? " (uncommitted)" : ""} · ${info.builtAt}`);
