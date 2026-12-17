const DISTINCT_IMAGE_CATEGORIES = new Set(["pizza", "noodles", "fried-rice", "shakes", "beverages", "desserts", "pastries"]);

export function needsDistinctProductImage(categoryId: string, imageUrl: string) {
  return DISTINCT_IMAGE_CATEGORIES.has(categoryId) && (imageUrl.startsWith("/images/menu-generated/") || imageUrl.startsWith("/images/categories/"));
}

export function getDistinctProductImage(categoryId: string, slug: string) {
  return `/api/menu-image/${encodeURIComponent(categoryId)}/${encodeURIComponent(slug)}.svg`;
}
