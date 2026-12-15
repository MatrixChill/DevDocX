import { describe, expect, it } from "vitest";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import { buildAssistantDraft, selectedItems } from "@/lib/assistant-project";
import { planProject } from "@/lib/architect";
import type { PublicResource } from "@/lib/public";

const react = RESOURCE_BY_SLUG.get("react");
const nextjs = RESOURCE_BY_SLUG.get("next-js");

if (!react || !nextjs) throw new Error("fixtures missing from the catalogue");

const resources: PublicResource[] = [react, nextjs];
const plan = planProject({ idea: "quero criar um website para a minha banda" }, "pt");

describe("assistant project draft", () => {
  it("turns plan steps into editable tasks and keeps technologies as tools", () => {
    expect(plan).not.toBeNull();
    const draft = buildAssistantDraft({ question: "website para a banda", plan: plan ?? undefined, resources: [], locale: "pt" });

    const tasks = draft.items.filter((item) => item.kind === "task");
    expect(tasks.length).toBe(plan?.steps.length ?? 0);
    expect(tasks[0]?.title).toMatch(/^01 · /);
    expect(tasks[0]?.note).toBeTruthy();

    const technologies = draft.items.filter((item) => item.origin === "technology");
    expect(technologies.length).toBeGreaterThan(0);
    expect(technologies[0]?.slug).toBeTruthy();
    expect(technologies[0]?.selected).toBe(true);
    expect(draft.name.length).toBeGreaterThan(0);
  });

  it("adds catalogue resources as references with a link to the record", () => {
    const draft = buildAssistantDraft({ question: "website", resources, locale: "pt" });
    const references = draft.items.filter((item) => item.origin === "resource");
    expect(references.map((item) => item.slug)).toEqual(["react", "next-js"]);
    expect(references[0]?.url).toBe("/resources/react");
    expect(references[0]?.kind).toBe("reference");
  });

  it("never lists the same slug twice and reports what it dropped", () => {
    const duplicated = buildAssistantDraft({
      question: "website",
      plan: plan ?? undefined,
      resources: [...resources, react, nextjs],
      locale: "pt",
      existingSlugs: ["next-js"],
    });

    const slugs = duplicated.items.map((item) => item.slug).filter(Boolean);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(duplicated.items.some((item) => item.slug === "next-js")).toBe(false);
    expect(duplicated.skipped.length).toBeGreaterThan(0);
    expect(duplicated.skipped.every((entry) => entry.reason === "duplicate")).toBe(true);
  });

  it("recognises a task it has already written, by title", () => {
    expect(plan).not.toBeNull();
    const first = buildAssistantDraft({ question: "website", plan: plan ?? undefined, resources: [], locale: "pt" });
    const task = first.items.find((item) => item.kind === "task");
    expect(task).toBeTruthy();

    const second = buildAssistantDraft({
      question: "website",
      plan: plan ?? undefined,
      resources: [],
      locale: "pt",
      existingTitles: [task?.title ?? ""],
    });
    expect(second.items.some((item) => item.title === task?.title)).toBe(false);
    expect(second.skipped.some((entry) => entry.title === task?.title)).toBe(true);
  });

  it("works without a plan and without an AI provider", () => {
    const draft = buildAssistantDraft({ question: "preciso de uma biblioteca", resources, locale: "en" });
    expect(draft.items).toHaveLength(2);
    expect(draft.summary).toMatch(/assistant/i);
    expect(draft.name).toMatch(/Assistant:/);
  });

  it("returns nothing to write when there is nothing to save", () => {
    const draft = buildAssistantDraft({ question: "olá", resources: [], locale: "pt" });
    expect(draft.items).toEqual([]);
    expect(selectedItems(draft, [])).toEqual([]);
  });

  it("stops at a bounded number of items", () => {
    const many = Array.from({ length: 60 }, (_, index) => ({
      ...resources[0],
      slug: `generated-${index}`,
      url: `/resources/generated-${index}`,
    })) as PublicResource[];
    const draft = buildAssistantDraft({ question: "website", resources: many, locale: "pt" });
    expect(draft.items).toHaveLength(40);
  });

  it("keeps only the confirmed keys", () => {
    const draft = buildAssistantDraft({ question: "website", resources, locale: "pt" });
    const first = draft.items[0];
    expect(first).toBeTruthy();
    const kept = selectedItems(draft, [first?.key ?? ""]);
    expect(kept).toHaveLength(1);
    expect(kept[0]?.key).toBe(first?.key);
  });
});
