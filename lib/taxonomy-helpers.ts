import { CATEGORIES, CATEGORY_BY_SLUG, GROUP_BY_ID, GROUPS, categoriesInGroup } from "@/lib/taxonomy";

export { CATEGORIES, CATEGORY_BY_SLUG, GROUP_BY_ID, GROUPS, categoriesInGroup };

export function CATALOG_BY_SLUG(slug: string) {
  return CATEGORY_BY_SLUG.get(slug);
}

export function groupsSlugValid(slug: string): boolean {
  return CATEGORY_BY_SLUG.has(slug);
}
