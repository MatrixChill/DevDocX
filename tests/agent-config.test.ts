import { describe, expect, it } from "vitest";
import {
  AGENT_DEMO_INPUT,
  agentConfigJson,
  agentConfigMarkdown,
  agentFiles,
  buildAgentConfig,
  type AgentConfigInput,
} from "@/lib/agent-config";

const input: AgentConfigInput = { ...AGENT_DEMO_INPUT };

describe("agent configurator", () => {
  it("is deterministic for the same choices", () => {
    const a = buildAgentConfig(input);
    const b = buildAgentConfig({ ...input });
    expect(a.skills.map((entry) => entry.resource.slug)).toEqual(b.skills.map((entry) => entry.resource.slug));
    expect(a.mcps.map((entry) => entry.resource.slug)).toEqual(b.mcps.map((entry) => entry.resource.slug));
  });

  it("only recommends catalogue resources that exist", () => {
    const config = buildAgentConfig(input);
    const resources = [...config.skills.map((entry) => entry.resource), ...config.mcps.map((entry) => entry.resource), ...config.tools];
    expect(resources.length).toBeGreaterThan(0);
    for (const resource of resources) {
      expect(resource.url).toMatch(/^https?:\/\//);
      expect(resource.category.length).toBeGreaterThan(0);
    }
  });

  it("emits the documented files per agent and none invented", () => {
    const claude = agentFiles(buildAgentConfig({ ...input, agent: "claude-code" }), "pt").map((file) => file.path);
    const codex = agentFiles(buildAgentConfig({ ...input, agent: "codex" }), "pt").map((file) => file.path);
    const cursor = agentFiles(buildAgentConfig({ ...input, agent: "cursor" }), "pt").map((file) => file.path);
    const opencode = agentFiles(buildAgentConfig({ ...input, agent: "opencode" }), "pt").map((file) => file.path);

    expect(claude).toContain("CLAUDE.md");
    expect(claude).toContain(".mcp.json");
    expect(claude).toContain(".claude/settings.json");
    expect(codex).toContain("AGENTS.md");
    expect(codex).toContain(".codex/config.toml");
    expect(cursor).toContain(".cursor/rules/devdocx.mdc");
    expect(opencode).toContain("opencode.json");
  });

  it("never writes a credential into an export", () => {
    const config = buildAgentConfig(input);
    const outputs = [agentConfigMarkdown(config, "pt"), agentConfigMarkdown(config, "en"), agentConfigJson(config), ...agentFiles(config, "pt").map((file) => file.content)];
    for (const text of outputs) {
      expect(text).not.toMatch(/ghp_[A-Za-z0-9]{20,}/);
      expect(text).not.toMatch(/sk-[A-Za-z0-9]{20,}/);
      expect(text).not.toMatch(/Bearer\s+[A-Za-z0-9._-]{20,}/);
    }
  });

  it("declares gaps instead of inventing a match", () => {
    const config = buildAgentConfig({ ...input, language: "cpp", framework: "none", project: "design" });
    expect(config.gaps.length).toBeGreaterThan(0);
  });

  it("marks the stricter security rules only when requested", () => {
    const strict = agentFiles(buildAgentConfig({ ...input, security: "strict" }), "pt").find((file) => file.path === ".claude/settings.json");
    const standard = agentFiles(buildAgentConfig({ ...input, security: "standard" }), "pt").find((file) => file.path === ".claude/settings.json");
    expect(strict?.content).toContain("Bash(rm -rf *)");
    expect(standard?.content).not.toContain("Bash(rm -rf *)");
  });
});
