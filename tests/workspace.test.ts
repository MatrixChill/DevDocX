import { describe, expect, it } from "vitest";
import {
  addItem,
  createProject,
  emptyWorkspace,
  moveItem,
  parseWorkspace,
  removeItem,
  removeProject,
  toggleTask,
  updateProject,
  workspaceJson,
  workspaceMarkdown,
  workspaceStats,
} from "@/lib/workspace";

function seeded() {
  let state = createProject(emptyWorkspace(), { name: "Atlas pessoal", id: "p1", summary: "Projeto de teste" });
  state = addItem(state, "p1", { id: "i1", kind: "effect", title: "Liquid Glass", slug: "liquid-glass" });
  state = addItem(state, "p1", { id: "i2", kind: "tool", title: "VS Code", slug: "visual-studio-code" });
  state = addItem(state, "p1", { id: "i3", kind: "task", title: "Medir LCP" });
  return state;
}

describe("workspace", () => {
  it("creates projects and items, rejecting empty names", () => {
    const state = seeded();
    expect(state.projects).toHaveLength(1);
    expect(state.projects[0]!.items).toHaveLength(3);
    expect(createProject(state, { name: "   " })).toBe(state);
    expect(addItem(state, "p1", { kind: "note", title: "  " })).toBe(state);
  });

  it("reorders, toggles and removes without losing other items", () => {
    let state = seeded();
    state = moveItem(state, "p1", "i3", -1);
    expect(state.projects[0]!.items.map((item) => item.id)).toEqual(["i1", "i3", "i2"]);
    state = moveItem(state, "p1", "i1", -1);
    expect(state.projects[0]!.items[0]!.id).toBe("i1");

    state = toggleTask(state, "p1", "i3");
    expect(state.projects[0]!.items.find((item) => item.id === "i3")!.done).toBe(true);

    state = removeItem(state, "p1", "i2");
    expect(state.projects[0]!.items).toHaveLength(2);
    state = updateProject(state, "p1", { name: "Renomeado" });
    expect(state.projects[0]!.name).toBe("Renomeado");
    state = removeProject(state, "p1");
    expect(state.projects).toHaveLength(0);
  });

  it("counts tasks and items", () => {
    expect(workspaceStats(seeded())).toEqual({ projects: 1, items: 3, tasks: 1, done: 0 });
  });

  it("exports markdown and JSON from the same state", () => {
    const state = seeded();
    const markdown = workspaceMarkdown(state);
    expect(markdown).toContain("## Atlas pessoal");
    expect(markdown).toContain("### Efeito");
    expect(markdown).toContain("Liquid Glass");
    expect(markdown).toContain("(por fazer)");

    const round = parseWorkspace(workspaceJson(state));
    expect(round.error).toBeUndefined();
    expect(round.state.projects).toEqual(state.projects);
  });

  it("drops dangerous URLs and unknown slugs from an imported file", () => {
    const imported = parseWorkspace(
      JSON.stringify({
        version: 1,
        projects: [
          {
            id: "p1",
            name: "Importado",
            items: [
              { id: "a", kind: "tool", title: "Mau link", url: "javascript:alert(1)" },
              { id: "b", kind: "tool", title: "Bom link", url: "https://example.com", slug: "react" },
              { id: "c", kind: "tool", title: "Slug estranho", slug: "../etc/passwd" },
              { id: "d", kind: "inventado", title: "Tipo desconhecido" },
            ],
          },
        ],
      }),
    );
    const items = imported.state.projects[0]?.items ?? [];
    expect(items).toHaveLength(3);
    expect(items.find((item) => item.id === "a")?.url).toBeUndefined();
    expect(items.find((item) => item.id === "b")?.url).toBe("https://example.com");
    expect(items.find((item) => item.id === "c")?.slug).toBeUndefined();
  });

  it("does not pollute the prototype from a crafted file", () => {
    parseWorkspace('{"version":1,"projects":[],"__proto__":{"polluted":true}}');
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it("refuses a file larger than the import budget", () => {
    const huge = JSON.stringify({ version: 1, projects: [], pad: "x".repeat(2_100_000) });
    expect(parseWorkspace(huge).error).toContain("grande");
  });

  it("refuses an invalid import instead of merging junk", () => {
    expect(parseWorkspace("not json").error).toContain("JSON");
    expect(parseWorkspace(JSON.stringify({ version: 2, projects: [] })).state.projects).toHaveLength(0);
    expect(parseWorkspace(JSON.stringify({ version: 1, projects: [{ name: "sem id" }] })).error).toContain(
      "Nenhum projeto",
    );
  });
});
