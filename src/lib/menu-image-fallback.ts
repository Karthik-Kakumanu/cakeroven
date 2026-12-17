const pizzaFallbackImages = {
  veg: "/images/menu-generated/pizza-veg.svg",
  paneer: "/images/menu-generated/pizza-paneer.svg",
  chicken: "/images/menu-generated/pizza-chicken.svg",
  special: "/images/menu-generated/pizza-special.svg",
} as const;

export function getPizzaFallbackImage(product: { slug: string; dietary?: string | null }) {
  if (product.slug.includes("cake-roven-special")) return pizzaFallbackImages.special;
  if (product.dietary === "non-veg") return pizzaFallbackImages.chicken;
  if (product.slug.includes("paneer")) return pizzaFallbackImages.paneer;
  return pizzaFallbackImages.veg;
}

export function normalizeMenuImage(item: {
  category_id?: unknown;
  slug?: unknown;
  dietary?: unknown;
  image_url?: unknown;
}) {
  const categoryId = String(item.category_id ?? "");
  const imageUrl = String(item.image_url ?? "");
  if (!item.slug) return item;

  const generatedImage = generatedImages[`${categoryId}-${String(item.slug)}`];
  const isLegacyCategoryImage = imageUrl.startsWith("/images/menu-generated/") || imageUrl.startsWith("/images/categories/");
  if (needsDistinctProductImage(categoryId, imageUrl)) return { ...item, image_url: getDistinctProductImage(categoryId, String(item.slug)) };
  if (generatedImage && isLegacyCategoryImage) return { ...item, image_url: generatedImage };
  if (categoryId === "pizza" && imageUrl === "/images/menu-generated/pizza.webp") {
    return { ...item, image_url: getPizzaFallbackImage({ slug: String(item.slug), dietary: item.dietary == null ? null : String(item.dietary) }) };
  }
  return item;
}
import generatedProductImages from "@/data/generated-product-images.json";
import { getDistinctProductImage, needsDistinctProductImage } from "@/lib/menu-product-image";

const generatedImages = generatedProductImages as Record<string, string>;

