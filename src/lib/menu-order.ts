import { CATEGORIES } from "@/data/cake-roven-menu";
import type { MenuItem } from "@/types/cafe";

const categoryOrder = new Map(CATEGORIES.map((category, index) => [category.id, index]));

export function sortMenuItemsByCategory(items: MenuItem[]) {
  return items.map((item, index) => ({ item, index })).sort((a, b) => {
    const difference = (categoryOrder.get(a.item.categoryId) ?? Number.MAX_SAFE_INTEGER) - (categoryOrder.get(b.item.categoryId) ?? Number.MAX_SAFE_INTEGER);
    return difference || a.index - b.index;
  }).map(({ item }) => item);
}
