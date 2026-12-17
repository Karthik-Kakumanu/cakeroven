import generatedProductImages from "@/data/generated-product-images.json";
import { getDistinctProductImage, needsDistinctProductImage } from "@/lib/menu-product-image";

const generatedImages = generatedProductImages as Record<string, string>;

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

function isRealProductImageUrl(url: string) {
  return Boolean(
    url &&
    !url.startsWith("/images/menu-generated/") &&
    !url.startsWith("/images/categories/") &&
    !url.startsWith("/api/menu-image/") &&
    url !== "/images/products/temporary-placeholder.svg" &&
    url !== "/images/food-placeholder.svg"
  );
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
  const isLegacyOrPlaceholder = !isRealProductImageUrl(imageUrl);

  if (isRealProductImageUrl(imageUrl)) return item;
  if (generatedImage && isRealProductImageUrl(generatedImage) && isLegacyOrPlaceholder) {
    return { ...item, image_url: generatedImage };
  }
  if (needsDistinctProductImage(categoryId, imageUrl)) {
    return { ...item, image_url: getDistinctProductImage(categoryId, String(item.slug)) };
  }
  if (generatedImage && isLegacyOrPlaceholder) return { ...item, image_url: generatedImage };
  if (categoryId === "pizza" && imageUrl === "/images/menu-generated/pizza.webp") {
    return { ...item, image_url: getPizzaFallbackImage({ slug: String(item.slug), dietary: item.dietary == null ? null : String(item.dietary) }) };
  }
  return item;
}

