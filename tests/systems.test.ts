import { describe, expect, it } from "vitest";
import { RESOURCES } from "../lib/catalog";
import { PLATFORMS } from "../lib/types";
import {
  RUN_MODES,
  SYSTEM_TARGETS,
  TARGET_GROUP_ORDER,
  crossPlatformRows,
  declaresTarget,
  targetCounts,
  targetsInGroup,
} from "../lib/systems";

describe("systems hub", () => {
  it("covers every platform the catalogue can declare", () => {
    expect(SYSTEM_TARGETS.map((target) => target.id).sort()).toEqual([...PLATFORMS].sort());
  });

  it("puts every target in one declared kind, and every kind has a target", () => {
    for (const target of SYSTEM_TARGETS) {
      expect(TARGET_GROUP_ORDER).toContain(target.group);
    }
    for (const group of TARGET_GROUP_ORDER) {
      expect(targetsInGroup(group).length, group).toBeGreaterThan(0);
    }
    const counted = TARGET_GROUP_ORDER.flatMap((group) => targetsInGroup(group).map((target) => target.id));
    expect(counted.sort()).toEqual([...PLATFORMS].sort());
  });

  it("counts exactly the records that declare the target", () => {
    for (const target of targetCounts()) {
      const expected = RESOURCES.filter((resource) => resource.platforms.includes(target.id)).length;
      expect(target.count, target.id).toBe(expected);
    }
  });

  it("shows only rows declared on three or more targets, without inventing cells", () => {
    const rows = crossPlatformRows();
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(row.platforms.length).toBeGreaterThanOrEqual(3);
      for (const target of SYSTEM_TARGETS) {
        expect(declaresTarget(row, target.id)).toBe(row.platforms.includes(target.id));
      }
    }
  });

  it("orders by declared breadth, not by a score", () => {
    const rows = crossPlatformRows(24);
    for (let index = 1; index < rows.length; index += 1) {
      expect(rows[index - 1]!.platforms.length).toBeGreaterThanOrEqual(rows[index]!.platforms.length);
    }
  });
});

describe("run modes", () => {
  it("has unique ids and only catalogue values as claimed targets", () => {
    const ids = RUN_MODES.map((mode) => mode.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const mode of RUN_MODES) {
      for (const target of mode.targets) {
        expect(PLATFORMS).toContain(target);
      }
    }
  });

  it("does not claim a target without a catalogue value behind it", () => {
    const byId = new Map(RUN_MODES.map((mode) => [mode.id, mode]));
    expect(byId.get("wsl")?.targets).toEqual([]);
    expect(byId.get("wine")?.targets).toEqual([]);
    expect(byId.get("virtual")?.targets).toEqual([]);
    expect(byId.get("container")?.targets).toEqual(["docker"]);
    expect(byId.get("browser")?.targets).toEqual(["web"]);
  });
});
