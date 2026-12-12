import { useEffect, useState } from "react";
import type { CategoryId, MenuItem } from "@/types/cafe";

function mapItem(item: Record<string, unknown>): MenuItem {
  return { id: String(item.id), name: String(item.name), slug: String(item.slug), description: String(item.description || ""), price: Number(item.price_paise || 0) / 100, categoryId: String(item.category_id) as CategoryId, dietary: (item.dietary as MenuItem["dietary"]) || null, image: String(item.image_url || "/images/products/temporary-placeholder.svg"), rating: item.rating ? Number(item.rating) : undefined, reviewCount: Number(item.review_count || 0), prepTimeMinutes: item.prep_time_minutes ? Number(item.prep_time_minutes) : undefined, calories: item.calories ? Number(item.calories) : undefined, isBestseller: Boolean(item.is_bestseller), isRecommended: Boolean(item.is_recommended), isNew: Boolean(item.is_new), isSpicy: Boolean(item.is_spicy), isAvailable: Boolean(item.is_available), customizationGroups: [] };
}

export function useMenuCatalog(): MenuItem[] {
  const [items, setItems] = useState<MenuItem[]>([]);
  useEffect(() => { const controller = new AbortController(); fetch("/api/menu", { signal: controller.signal, cache: "no-store" }).then(async (response) => { if (!response.ok) throw new Error("menu unavailable"); const data = await response.json() as { items?: Array<Record<string, unknown>> }; setItems((data.items || []).map(mapItem)); }).catch(() => undefined); return () => controller.abort(); }, []);
  return items;
}
