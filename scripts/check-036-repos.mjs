import { writeFile } from "node:fs/promises";

const repos = [
  "microsoft/vscode",
  "langchain-ai/langchain",
  "langgenius/dify",
  "excalidraw/excalidraw",
  "blender/blender",
  "godotengine/godot",
  "supabase/supabase",
  "ollama/ollama",
  "hoppscotch/hoppscotch",
  "penpot/penpot",
  "AppFlowy-IO/AppFlowy",
  "rustdesk/rustdesk",
  "gdevelopapp/GDevelop",
  "neovim/neovim",
  "zed-industries/zed",
  "twentyhq/twenty",
];
const rows = [];
for (const repo of repos) {
  try {
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: { "user-agent": "DevDocX-0.36-source-check", accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    rows.push({
      repo,
      url: data.html_url,
      description: data.description,
      license: data.license?.spdx_id ?? null,
      stars: data.stargazers_count,
      pushedAt: data.pushed_at,
      archived: data.archived,
      language: data.language,
      homepage: data.homepage,
      topics: (data.topics ?? []).slice(0, 8),
    });
  } catch (error) {
    rows.push({ repo, error: String(error) });
  }
}
await writeFile("artifacts/036/repos.json", JSON.stringify({ checkedAt: new Date().toISOString(), rows }, null, 2));
for (const row of rows) console.log(row.repo, row.license, row.stars, row.pushedAt, row.archived, row.error ?? "");
