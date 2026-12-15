import { describe, expect, it } from "vitest";
import {
  ICON_CATEGORIES,
  ICON_SETS,
  ICON_SET_BY_ID,
  iconNameLabel,
  iconRef,
  parseIconRef,
} from "@/lib/icon-sets";
import {
  ICON_COUNT,
  ICON_COUNTS_BY_CATEGORY,
  ICON_COUNTS_BY_SET,
  iconSuggestions,
  lookupIcon,
  sameNameMap,
  searchIcons,
} from "@/lib/icons";

describe("Icon Studio index", () => {
  it("contains more than 45,000 individual icons from nine licensed sets", () => {
    expect(ICON_SETS).toHaveLength(9);
    expect(ICON_COUNT).toBeGreaterThan(45_000);
    expect(Object.values(ICON_COUNTS_BY_SET).reduce((sum, count) => sum + count, 0)).toBe(ICON_COUNT);
    for (const set of ICON_SETS) {
      expect(ICON_COUNTS_BY_SET[set.id], set.id).toBeGreaterThan(1_000);
      expect(["ISC", "MIT", "Apache 2.0", "CC0 1.0"]).toContain(set.license);
      expect(set.licenseUrl.startsWith("https://")).toBe(true);
      expect(set.sourceUrl.startsWith("https://")).toBe(true);
    }
    expect(ICON_SET_BY_ID.get("simple-icons")?.brand).toBe(true);
    expect(ICON_SET_BY_ID.get("lucide")?.brand).toBe(false);
  });

  it("puts icons in all eighteen requested categories and names them", () => {
    expect(ICON_CATEGORIES).toHaveLength(18);
    for (const category of ICON_CATEGORIES) {
      expect(ICON_COUNTS_BY_CATEGORY[category.id], category.id).toBeGreaterThan(10);
      expect(category.pt.length).toBeGreaterThan(2);
      expect(category.en.length).toBeGreaterThan(2);
    }
    expect(iconNameLabel("arrow-big-left")).toBe("Arrow Big Left");
    expect(iconNameLabel("ai")).toBe("AI");
  });

  it("finds icons by name, Portuguese synonym and purpose", () => {
    const house = searchIcons({ q: "house" });
    expect(house.total).toBeGreaterThan(20);
    expect(house.items.every((item) => item.name.includes("house"))).toBe(true);

    const casa = searchIcons({ q: "casa" });
    expect(casa.total).toBeGreaterThan(0);
    expect(casa.items.some((item) => item.name.includes("house") || item.name.includes("home"))).toBe(true);

    const login = searchIcons({ q: "login" });
    expect(login.items.some((item) => item.name.includes("log-in"))).toBe(true);

    const empty = searchIcons({ q: "zzzz-not-an-icon" });
    expect(empty.total).toBe(0);
    expect(empty.items).toHaveLength(0);
  });

  it("combines set, category and query filters without inventing results", () => {
    const brands = searchIcons({ set: "simple-icons", category: "brands", perPage: 24 });
    expect(brands.total).toBe(ICON_COUNTS_BY_SET["simple-icons"]);
    expect(brands.items.every((item) => item.set === "simple-icons")).toBe(true);

    const lucideBirds = searchIcons({ set: "lucide", q: "bird" });
    expect(lucideBirds.items.every((item) => item.set === "lucide")).toBe(true);

    const security = searchIcons({ category: "security", perPage: 24 });
    expect(security.items.every((item) => item.category === "security")).toBe(true);
  });

  it("pages without repeating an icon", () => {
    const first = searchIcons({ q: "arrow", page: 1, perPage: 24 });
    const second = searchIcons({ q: "arrow", page: 2, perPage: 24 });
    expect(first.pages).toBeGreaterThan(2);
    const refs = new Set([...first.items, ...second.items].map((item) => `${item.set}:${item.name}`));
    expect(refs.size).toBe(first.items.length + second.items.length);
    expect(second.page).toBe(2);
    expect(searchIcons({ q: "arrow", page: 9999, perPage: 24 }).page).toBe(first.pages);
  });

  it("resolves deep links and saved refs for hyphenated set ids", () => {
    expect(parseIconRef("icon:lucide-house")).toEqual({ set: "lucide", name: "house" });
    expect(parseIconRef("icon:simple-icons-github")).toEqual({ set: "simple-icons", name: "github" });
    expect(parseIconRef("icon:material-symbols-home")).toEqual({ set: "material-symbols", name: "home" });
    expect(parseIconRef("icon:nope-house")).toBeNull();
    expect(parseIconRef("font:inter")).toBeNull();
    expect(iconRef("tabler", "home")).toBe("icon:tabler-home");
    expect(lookupIcon("lucide", "house")).toBeTruthy();
    expect(lookupIcon("lucide", "not-real")).toBeUndefined();
  });

  it("suggests only real same-name icons from other sets", () => {
    const house = lookupIcon("lucide", "house")!;
    const suggestions = iconSuggestions(house);
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.every((item) => item.name === "house" && item.set !== "lucide")).toBe(true);
    const map = sameNameMap([house]);
    expect(map.house?.length).toBeGreaterThan(0);
  });
});
